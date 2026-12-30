"use client";

import { useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { unwrapAction, type ActionResult } from "@/lib/action-result";
import { fetchJson } from "@/lib/api-client";
import { createUuid } from "@/lib/create-uuid";
import {
  getOccurrencesApiPath,
  occurrenceKeys,
  type Viewer,
} from "@/lib/occurrences/query-keys";
import type { CommentData } from "@/lib/occurrences/types";
import type { CommentValues, CreateCommentInput } from "@/lib/schemas/comment";

/** Server Action da área em que a pessoa está. */
export type CreateCommentAction = (
  input: CreateCommentInput,
) => Promise<ActionResult<CommentData>>;

/** Conversa de uma ocorrência, do comentário mais antigo ao mais recente. */
export function useComments(viewer: Viewer, number: number) {
  return useQuery({
    queryKey: occurrenceKeys.comments(viewer, number),
    queryFn: ({ signal }) =>
      fetchJson<CommentData[]>(`${getOccurrencesApiPath(viewer)}/${number}/comentarios`, signal),
  });
}

/** Publica um comentário e só o mostra depois que o servidor confirma. */
export function useCreateComment(
  viewer: Viewer,
  number: number,
  createComment: CreateCommentAction,
) {
  const queryClient = useQueryClient();
  const queryKey = occurrenceKeys.comments(viewer, number);
  // Repetir o mesmo texto após uma falha usa o mesmo envio; texto alterado é outro envio.
  const submissionRef = useRef<{ body: string; id: string } | null>(null);

  return useMutation({
    mutationFn: ({ body }: CommentValues) => {
      if (submissionRef.current?.body !== body) {
        submissionRef.current = { body, id: createUuid() };
      }
      return unwrapAction(
        createComment({ body, occurrenceNumber: number, submissionId: submissionRef.current.id }),
      );
    },
    onSuccess: (comment) => {
      submissionRef.current = null;
      queryClient.setQueryData<CommentData[]>(queryKey, (comments) =>
        comments?.some(({ id }) => id === comment.id) ? comments : comments && [...comments, comment],
      );
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}
