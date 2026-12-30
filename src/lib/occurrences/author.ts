import "server-only";

/** Autor definido pela sessão, nunca por dado do formulário (RN11). */
export type Author = { type: "resident"; id: number } | { type: "staff"; id: string };

/** Colunas de autoria, iguais em ocorrências e comentários. */
export function toAuthorColumns(author: Author) {
  return author.type === "resident"
    ? { author_type: "resident", resident_id: author.id, staff_id: null }
    : { author_type: "staff", resident_id: null, staff_id: author.id };
}

export function isSameAuthor(
  row: { author_type: string; resident_id: number | null; staff_id: string | null },
  author: Author,
): boolean {
  return (
    row.author_type === author.type &&
    (author.type === "resident" ? row.resident_id : row.staff_id) === author.id
  );
}
