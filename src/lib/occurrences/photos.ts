import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { PHOTO_BUCKET } from "@/lib/occurrences/constants";
import { logServerError } from "@/lib/server-action";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Author } from "./author";

const ACCEPTED_FORMATS = ["jpeg", "png", "webp"];
const MAX_INPUT_PIXELS = 100_000_000;
const MAX_SIDE_IN_PIXELS = 2560;
const WEBP_QUALITY = 82;
const PENDING_LIFETIME_IN_MS = 24 * 60 * 60 * 1000;

/** A foto enviada falta ou não é uma imagem aceita. */
export class InvalidPhotoError extends Error {
  constructor() {
    super("Foto ausente ou inválida");
    this.name = "InvalidPhotoError";
  }
}

const getBucket = () => createAdminClient().storage.from(PHOTO_BUCKET);

/** O caminho sai da sessão: ninguém usa a foto pendente de outra pessoa. */
const getPendingFolder = (author: Author) => `pendentes/${author.type}/${author.id}`;

/** Autoriza o envio de uma foto direto do navegador ao Storage. */
export async function createPhotoUpload(author: Author) {
  const photoId = randomUUID();
  const { data, error } = await getBucket().createSignedUploadUrl(
    `${getPendingFolder(author)}/${photoId}`,
  );
  if (error) throw new Error(`Falha ao autorizar o envio da foto: ${error.message}`);
  return { photoId, uploadUrl: data.signedUrl };
}

/**
 * Confere o conteúdo, corrige a rotação e grava a versão final, sem os metadados.
 * Isso remove a localização GPS, já que todos os moradores verão a foto.
 */
export async function publishPhoto(author: Author, photoId: string): Promise<string> {
  const bucket = getBucket();
  const pending = await bucket.download(`${getPendingFolder(author)}/${photoId}`);
  if (pending.error) {
    const status = "status" in pending.error ? pending.error.status : undefined;
    if (status === 400 || status === 404) throw new InvalidPhotoError();
    throw new Error(`Falha ao ler a foto enviada: ${pending.error.name}`);
  }

  const image = await normalizePhoto(Buffer.from(await pending.data.arrayBuffer()));
  const path = `fotos/${randomUUID()}.webp`;
  const { error } = await bucket.upload(path, image, { contentType: "image/webp" });
  if (error) throw new Error(`Falha ao gravar a foto: ${error.message}`);
  return path;
}

export async function normalizePhoto(content: Buffer): Promise<Buffer> {
  try {
    const image = sharp(content, { limitInputPixels: MAX_INPUT_PIXELS });
    const { format } = await image.metadata();
    if (!ACCEPTED_FORMATS.includes(format)) throw new InvalidPhotoError();
    return await image
      .rotate()
      .resize({
        width: MAX_SIDE_IN_PIXELS,
        height: MAX_SIDE_IN_PIXELS,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();
  } catch {
    throw new InvalidPhotoError();
  }
}

/** Apaga arquivos sem interromper quem chamou; uma sobra não afeta o usuário. */
export async function removePhotos(paths: string[]) {
  if (paths.length === 0) return;
  const { error } = await getBucket().remove(paths);
  if (error) logServerError("limpar-fotos", error);
}

export const removePendingPhoto = (author: Author, photoId: string) =>
  removePhotos([`${getPendingFolder(author)}/${photoId}`]);

/** Apaga fotos que o autor enviou há mais de um dia e nunca usou. */
export async function removeExpiredPendingPhotos(author: Author) {
  const folder = getPendingFolder(author);
  const { data, error } = await getBucket().list(folder);
  if (error) return logServerError("listar-fotos-pendentes", error);
  const limit = Date.now() - PENDING_LIFETIME_IN_MS;
  await removePhotos(
    data
      .filter((file) => file.created_at && Date.parse(file.created_at) < limit)
      .map((file) => `${folder}/${file.name}`),
  );
}

export async function downloadPhoto(path: string): Promise<Blob> {
  const { data, error } = await getBucket().download(path);
  if (error) throw new Error(`Falha ao ler a foto: ${error.name}`);
  return data;
}
