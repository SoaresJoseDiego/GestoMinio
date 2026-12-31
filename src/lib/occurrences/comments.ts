import "server-only";
import type { ActionResult } from "@/lib/action-result";
import { limitSubmission } from "@/lib/rate-limit";
import { createCommentSchema, deleteCommentSchema } from "@/lib/schemas/comment";
import { toValidationFailure } from "@/lib/server-action";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSameAuthor, toAuthorColumns, type Author } from "./author";
import { getAuthorName } from "./list-occurrences";
import type { CommentData } from "./types";

const UNIQUE_VIOLATION = "23505";
/** A API do Supabase devolve no máximo 1.000 linhas por consulta. */
const BATCH_SIZE = 1000;

/** Os ids do autor servem só para `isOwn` e não saem daqui (RN24). Nenhum contato é lido (RN03). */
const COMMENT_COLUMNS =
  "id, body, author_type, resident_id, staff_id, created_at, residents(full_name)";

type CommentRow = {
  id: number;
  body: string;
  author_type: string;
  resident_id: number | null;
  staff_id: string | null;
  created_at: string;
  residents: { full_name: string } | null;
};

const toComment = (row: CommentRow, viewer: Author): CommentData => ({
  id: row.id,
  body: row.body,
  authorName: getAuthorName(row.residents),
  isStaff: row.author_type === "staff",
  isOwn: isSameAuthor(row, viewer),
  createdAt: row.created_at,
});

async function findOccurrenceId(number: number): Promise<number | null> {
  const { data, error } = await createAdminClient()
    .from("occurrences")
    .select("id")
    .eq("number", number)
    .maybeSingle();
  if (error) throw new Error(`Falha ao localizar a ocorrência: ${error.code}`);
  return data && data.id;
}

/**
 * Conversa completa, sem os excluídos (RN20), do comentário mais antigo ao mais recente, ou
 * nulo se a ocorrência não existir. Confira a sessão antes de chamar.
 */
export async function queryComments(
  number: number,
  viewer: Author,
): Promise<CommentData[] | null> {
  const occurrenceId = await findOccurrenceId(number);
  if (occurrenceId === null) return null;

  const comments: CommentData[] = [];
  while (true) {
    const { data, error } = await createAdminClient()
      .from("comments")
      .select(COMMENT_COLUMNS)
      .eq("occurrence_id", occurrenceId)
      .is("deleted_at", null)
      .order("created_at")
      .order("id")
      .range(comments.length, comments.length + BATCH_SIZE - 1);
    if (error) throw new Error(`Falha ao carregar os comentários: ${error.code}`);
    comments.push(...data.map((row) => toComment(row, viewer)));
    if (data.length < BATCH_SIZE) return comments;
  }
}

/** Publica com o autor da sessão, em qualquer status. Repetir o envio devolve o já publicado. */
export async function createComment(
  author: Author,
  input: unknown,
): Promise<ActionResult<CommentData>> {
  const parsed = createCommentSchema.safeParse(input);
  if (!parsed.success) return toValidationFailure(parsed.error);
  const { occurrenceNumber, submissionId, body } = parsed.data;

  const refusal = await limitSubmission("comentario", author);
  if (refusal) return refusal;

  const occurrenceId = await findOccurrenceId(occurrenceNumber);
  if (occurrenceId === null) {
    return { ok: false, code: "conflict", message: "Esta ocorrência não foi encontrada." };
  }

  const { data, error } = await createAdminClient()
    .from("comments")
    .insert({
      occurrence_id: occurrenceId,
      body,
      submission_id: submissionId,
      ...toAuthorColumns(author),
    })
    .select(COMMENT_COLUMNS)
    .single();
  if (!error) return { ok: true, data: toComment(data, author) };
  if (error.code === UNIQUE_VIOLATION) return findSubmission(author, occurrenceId, submissionId);
  throw new Error(`Falha ao publicar o comentário: ${error.code}`);
}

async function findSubmission(
  author: Author,
  occurrenceId: number,
  submissionId: string,
): Promise<ActionResult<CommentData>> {
  const { data, error } = await createAdminClient()
    .from("comments")
    .select(`${COMMENT_COLUMNS}, deleted_at`)
    .eq("submission_id", submissionId)
    .eq("occurrence_id", occurrenceId)
    .maybeSingle();
  if (error) throw new Error(`Falha ao conferir o envio: ${error.code}`);
  if (!data || !isSameAuthor(data, author)) {
    return { ok: false, code: "conflict", message: "Este envio não é válido. Recarregue a página." };
  }
  if (data.deleted_at !== null) {
    return {
      ok: false,
      code: "conflict",
      message:
        "Este comentário já foi publicado e excluído. Recarregue a página para publicar de novo.",
    };
  }
  return { ok: true, data: toComment(data, author) };
}

/**
 * Exclui um comentário do autor da sessão, só com a ocorrência não encerrada. O banco confere
 * a autoria e o status ao gravar. Repetir a exclusão conta como sucesso.
 */
export async function deleteComment(author: Author, input: unknown): Promise<ActionResult> {
  const parsed = deleteCommentSchema.safeParse(input);
  if (!parsed.success) return toValidationFailure(parsed.error);
  const { occurrenceNumber, commentId } = parsed.data;

  const { data, error } = await createAdminClient().rpc("delete_comment", {
    p_comment_id: commentId,
    p_occurrence_number: occurrenceNumber,
    ...(author.type === "resident" ? { p_resident_id: author.id } : { p_staff_id: author.id }),
  });
  if (error) throw new Error(`Falha ao excluir o comentário: ${error.code}`);

  switch (data) {
    case "deleted":
      return { ok: true, data: undefined };
    case "not_found":
      return { ok: false, code: "conflict", message: "Este comentário não foi encontrado." };
    case "closed":
      return {
        ok: false,
        code: "conflict",
        message: "Comentários não podem ser excluídos depois que a ocorrência é encerrada.",
      };
    default:
      throw new Error("Resposta inesperada ao excluir o comentário");
  }
}
