import "server-only";
import { after } from "next/server";
import type { ActionResult } from "@/lib/action-result";
import { limitSubmission } from "@/lib/rate-limit";
import { createOccurrenceSchema } from "@/lib/schemas/occurrence";
import { toValidationFailure } from "@/lib/server-action";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSameAuthor, toAuthorColumns, type Author } from "./author";
import {
  createPhotoUpload,
  InvalidPhotoError,
  publishPhoto,
  removeExpiredPendingPhotos,
  removePendingPhoto,
  removePhotos,
} from "./photos";

const UNIQUE_VIOLATION = "23505";

export type PhotoUpload = { photoId: string; uploadUrl: string };
export type CreatedOccurrence = { number: number };

/** Autoriza o envio de uma foto e aproveita para limpar as que o autor abandonou. */
export async function requestPhotoUpload(author: Author): Promise<ActionResult<PhotoUpload>> {
  const refusal = await limitSubmission("foto", author);
  if (refusal) return refusal;
  after(() => removeExpiredPendingPhotos(author));
  return { ok: true, data: await createPhotoUpload(author) };
}

/** Cria a ocorrência com o autor da sessão. Repetir o mesmo envio devolve a já criada. */
export async function createOccurrence(
  author: Author,
  input: unknown,
): Promise<ActionResult<CreatedOccurrence>> {
  const parsed = createOccurrenceSchema.safeParse(input);
  if (!parsed.success) return toValidationFailure(parsed.error);
  const { submissionId, photoId, ...values } = parsed.data;

  const existing = await findSubmission(author, submissionId);
  if (existing) return existing;

  // Antes da foto, que é a parte cara do envio.
  const refusal = await limitSubmission("ocorrencia", author);
  if (refusal) return refusal;

  let photoPath: string | null = null;
  try {
    if (photoId) photoPath = await publishPhoto(author, photoId);
  } catch (error) {
    if (!(error instanceof InvalidPhotoError)) throw error;
    if (photoId) after(() => removePendingPhoto(author, photoId));
    return {
      ok: false,
      code: "validation",
      message: "Confira os campos destacados.",
      fieldErrors: {
        photo: "Não foi possível usar esta foto. Escolha outra em JPG, PNG ou WebP, de até 5 MB, ou envie sem foto.",
      },
    };
  }

  const { data, error } = await createAdminClient()
    .from("occurrences")
    .insert({
      ...values,
      ...toAuthorColumns(author),
      submission_id: submissionId,
      photo_path: photoPath,
    })
    .select("number")
    .single();
  if (error) {
    if (photoPath) await removePhotos([photoPath]);
    const repeated =
      error.code === UNIQUE_VIOLATION ? await findSubmission(author, submissionId) : null;
    if (repeated) return repeated;
    throw new Error(`Falha ao criar a ocorrência: ${error.code}`);
  }
  if (photoId) after(() => removePendingPhoto(author, photoId));
  return { ok: true, data: { number: data.number } };
}

async function findSubmission(
  author: Author,
  submissionId: string,
): Promise<ActionResult<CreatedOccurrence> | null> {
  const { data, error } = await createAdminClient()
    .from("occurrences")
    .select("number, author_type, resident_id, staff_id")
    .eq("submission_id", submissionId)
    .maybeSingle();
  if (error) throw new Error(`Falha ao conferir o envio: ${error.code}`);
  if (!data) return null;
  if (isSameAuthor(data, author)) return { ok: true, data: { number: data.number } };
  return { ok: false, code: "conflict", message: "Este envio não é válido. Recarregue a página." };
}
