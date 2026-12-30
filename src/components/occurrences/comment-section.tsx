"use client";

import { LoadError } from "@/components/load-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Viewer } from "@/lib/occurrences/query-keys";
import { CommentForm } from "./comment-form";
import { CommentList } from "./comment-list";
import { useComments, type CreateCommentAction } from "./use-comments";

type CommentSectionProps = {
  viewer: Viewer;
  number: number;
  createComment: CreateCommentAction;
};

/** Conversa abaixo da ocorrência, igual nas duas áreas. */
export function CommentSection({ viewer, number, createComment }: CommentSectionProps) {
  const { data: comments, isError, refetch } = useComments(viewer, number);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Comentários</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="gap-5">
        {comments ? (
          comments.length > 0 ? (
            <CommentList comments={comments} />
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
    </Card>
  );
}
