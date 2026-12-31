"use client";

import { useRef, useState } from "react";
import { LoadError } from "@/components/load-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { isClosedStatus, type OccurrenceStatus } from "@/lib/occurrences/constants";
import type { Viewer } from "@/lib/occurrences/query-keys";
import { CommentForm } from "./comment-form";
import { CommentList } from "./comment-list";
import { DeleteCommentDialog } from "./delete-comment-dialog";
import { useComments, type CreateCommentAction, type DeleteCommentAction } from "./use-comments";

type CommentSectionProps = {
  viewer: Viewer;
  number: number;
  status: OccurrenceStatus;
  createComment: CreateCommentAction;
  deleteComment: DeleteCommentAction;
};

/** Conversa abaixo da ocorrência, igual nas duas áreas. */
export function CommentSection({
  viewer,
  number,
  status,
  createComment,
  deleteComment,
}: CommentSectionProps) {
  const { data: comments, isError, refetch } = useComments(viewer, number);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Fica aqui, e não no comentário, para o diálogo continuar aberto se o botão sumir.
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const isClosed = isClosedStatus(status);
  useResetOnHide(() => setDeletingId(null));

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 ref={titleRef} tabIndex={-1} className="outline-none">
            Comentários
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="gap-5">
        {comments ? (
          comments.length > 0 ? (
            <>
              <CommentList comments={comments} canDelete={!isClosed} onDelete={setDeletingId} />
              {isClosed && comments.some(({ isOwn }) => isOwn) && (
                <p className="text-xs text-muted-foreground">
                  Comentários não podem ser excluídos depois que a ocorrência é encerrada.
                </p>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">
              Ainda não há comentários. Escreva o primeiro.
            </p>
          )
        ) : isError ? (
          <LoadError
            title="Não foi possível carregar os comentários"
            onRetry={() => void refetch()}
          />
        ) : (
          <Skeleton className="h-20 w-full" role="status" aria-label="Carregando comentários" />
        )}
        <CommentForm viewer={viewer} number={number} createComment={createComment} />
      </CardContent>
      {deletingId !== null && (
        <DeleteCommentDialog
          viewer={viewer}
          number={number}
          commentId={deletingId}
          deleteComment={deleteComment}
          fallbackFocusRef={titleRef}
          onClose={() => setDeletingId(null)}
        />
      )}
    </Card>
  );
}
