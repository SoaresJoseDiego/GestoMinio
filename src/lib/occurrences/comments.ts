import "server-only";
import type { ActionResult } from "@/lib/action-result";
import { createCommentSchema } from "@/lib/schemas/comment";
import { toValidationFailure } from "@/lib/server-action";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSameAuthor, toAuthorColumns, type Author } from "./author";
import { getAuthorName } from "./list-occurrences";
import type { CommentData } from "./types";

const UNIQUE_VIOLATION = "23505";
/** A API do Supabase devolve no máximo 1.000 linhas por consulta. */
const BATCH_SIZE = 1000;

/** Do autor, só o nome: nenhum contato sai daqui (RN03). */
const COMMENT_COLUMNS = "id, body, author_type, created_at, residents(full_name)";

type CommentRow = {
  id: number;
  body: string;
  author_type: string;
  created_at: string;
  residents: { full_name: string } | null;
};

const toComment = (row: CommentRow): CommentData => ({
  id: row.id,
  body: row.body,
  authorName: getAuthorName(row.residents),
  isStaff: row.author_type === "staff",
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
 * Conversa completa, do comentário mais antigo ao mais recente, ou nulo se a ocorrência
 * não existir. Confira a sessão antes de chamar.
 */
export async function queryComments(number: number): Promise<CommentData[] | null> {
  const occurrenceId = await findOccurrenceId(number);
  if (occurrenceId === null) return null;

  const comments: CommentData[] = [];
  while (true) {
    const { data, error } = await createAdminClient()
      .from("comments")
      .select(COMMENT_COLUMNS)
      .eq("occurrence_id", occurrenceId)
      .order("created_at")
      .order("id")
      .range(comments.length, comments.length + BATCH_SIZE - 1);
    if (error) throw new Error(`Falha ao carregar os comentários: ${error.code}`);
    comments.push(...data.map(toComment));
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
  if (!error) return { ok: true, data: toComment(data) };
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
    .select(`${COMMENT_COLUMNS}, resident_id, staff_id`)
    .eq("submission_id", submissionId)
    .eq("occurrence_id", occurrenceId)
    .maybeSingle();
  if (error) throw new Error(`Falha ao conferir o envio: ${error.code}`);
  if (data && isSameAuthor(data, author)) return { ok: true, data: toComment(data) };
  return { ok: false, code: "conflict", message: "Este envio não é válido. Recarregue a página." };
}
