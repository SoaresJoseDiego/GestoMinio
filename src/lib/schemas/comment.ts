import { z } from "zod";
import { textSchema } from "./occurrence";

export const commentSchema = z.object({
  body: textSchema(1, 1000, "Escreva um comentário de 1 a 1.000 caracteres."),
});

export type CommentInput = z.input<typeof commentSchema>;
export type CommentValues = z.output<typeof commentSchema>;

/** Dados aceitos pela action. O autor nunca vem daqui (RN11). */
export const createCommentSchema = commentSchema.extend({
  occurrenceNumber: z.int().positive(),
  /** Identifica o envio, para que repetir não publique outro comentário. */
  submissionId: z.uuid(),
});

export type CreateCommentInput = z.input<typeof createCommentSchema>;

/** Comentário a excluir. O autor vem da sessão, nunca daqui (RN17). */
export const deleteCommentSchema = z.object({
  occurrenceNumber: z.int().positive(),
  commentId: z.int().positive(),
});

export type DeleteCommentInput = z.input<typeof deleteCommentSchema>;
