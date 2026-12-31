"use client";

import { CommentSection } from "@/components/occurrences/comment-section";
import { OccurrenceDetailsCard } from "@/components/occurrences/occurrence-details-card";
import { OccurrenceListSkeleton } from "@/components/occurrences/occurrence-list-states";
import { OccurrenceNotFound } from "@/components/occurrences/occurrence-not-found";
import { useOccurrence } from "@/components/occurrences/use-occurrence";
import { LoadError } from "@/components/load-error";
import type { Viewer } from "@/lib/occurrences/query-keys";
import type { OccurrenceDetailData } from "@/lib/occurrences/types";
import { createCommentAction, deleteCommentAction } from "../actions/comment";

type ResidentOccurrenceDetailProps = { residentId: number; number: number };

/** Detalhe visto pelo morador: sem contato do autor e sem ações de status. */
export function ResidentOccurrenceDetail({ residentId, number }: ResidentOccurrenceDetailProps) {
  const viewer: Viewer = { area: "morador", id: residentId };
  const { data, isError, refetch } = useOccurrence<OccurrenceDetailData>(viewer, number);

  if (data === undefined) {
    return isError ? (
      <LoadError title="Não foi possível carregar a ocorrência" onRetry={() => void refetch()} />
    ) : (
      <OccurrenceListSkeleton />
    );
  }
  if (data === null) return <OccurrenceNotFound />;
  return (
    <div className="flex flex-col gap-6">
      <OccurrenceDetailsCard
        occurrence={data}
        photoSrc={`/api/morador/ocorrencias/${number}/foto`}
      />
      <CommentSection
        viewer={viewer}
        number={number}
        status={data.status}
        createComment={createCommentAction}
        deleteComment={deleteCommentAction}
      />
    </div>
  );
}
