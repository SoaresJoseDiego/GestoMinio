"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireStaff } from "@/lib/auth/staff";
import { createComment } from "@/lib/occurrences/comments";
import type { CommentData } from "@/lib/occurrences/types";
import type { CreateCommentInput } from "@/lib/schemas/comment";
import { runAction } from "@/lib/server-action";

export async function createCommentAction(
  input: CreateCommentInput,
): Promise<ActionResult<CommentData>> {
  return runAction("comentar-equipe", async () => {
    const { id } = await requireStaff();
    return createComment({ type: "staff", id }, input);
  });
}
