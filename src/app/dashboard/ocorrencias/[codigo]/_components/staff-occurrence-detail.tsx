"use client";

import { CommentSection } from "@/components/occurrences/comment-section";
import { OccurrenceDetailsCard } from "@/components/occurrences/occurrence-details-card";
import { OccurrenceListSkeleton } from "@/components/occurrences/occurrence-list-states";
import { OccurrenceNotFound } from "@/components/occurrences/occurrence-not-found";
import { useOccurrence } from "@/components/occurrences/use-occurrence";
import { LoadError } from "@/components/load-error";
import type { Viewer } from "@/lib/occurrences/query-keys";
import type { StaffOccurrenceDetailData } from "@/lib/occurrences/types";
import { createCommentAction, deleteCommentAction } from "../actions/comment";
import { AuthorContactCard } from "./author-contact-card";
import { StatusCard } from "./status-card";

type StaffOccurrenceDetailProps = { staffId: string; number: number };

/** Detalhe visto pela equipe, com o contato do morador e a mudança de status. */
export function StaffOccurrenceDetail({ staffId, number }: StaffOccurrenceDetailProps) {
  const viewer: Viewer = { area: "equipe", id: staffId };
  const { data, isError, refetch } = useOccurrence<StaffOccurrenceDetailData>(viewer, number);

  if (data === undefined) {
    return isError ? (
      <LoadError title="Não foi possível carregar a ocorrência" onRetry={() => void refetch()} />
    ) : (
      <OccurrenceListSkeleton />
    );
  }
  if (data === null) return <OccurrenceNotFound />;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
      <OccurrenceDetailsCard
        occurrence={data}
        photoSrc={`/api/equipe/ocorrencias/${number}/foto`}
      />
      {/* Em telas pequenas, fica antes da conversa, que pode ser longa. */}
      <div className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <StatusCard
          viewer={viewer}
          number={number}
          status={data.status}
          statusVersion={data.statusVersion}
        />
        {data.contact && <AuthorContactCard name={data.authorName} contact={data.contact} />}
      </div>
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
