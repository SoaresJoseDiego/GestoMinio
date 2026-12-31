"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireResident } from "@/lib/auth/resident";
import { createComment, deleteComment } from "@/lib/occurrences/comments";
import type { CommentData } from "@/lib/occurrences/types";
import type { CreateCommentInput, DeleteCommentInput } from "@/lib/schemas/comment";
import { runAction } from "@/lib/server-action";

export async function createCommentAction(
  input: CreateCommentInput,
): Promise<ActionResult<CommentData>> {
  return runAction("comentar-morador", async () => {
    const { id } = await requireResident();
    return createComment({ type: "resident", id }, input);
  });
}

export async function deleteCommentAction(input: DeleteCommentInput): Promise<ActionResult> {
  return runAction("excluir-comentario-morador", async () => {
    const { id } = await requireResident();
    return deleteComment({ type: "resident", id }, input);
  });
}
