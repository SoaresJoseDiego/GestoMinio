import type { Metadata } from "next";
import { HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { BackToListLink } from "@/components/occurrences/back-to-list-link";
import { OccurrenceListSkeleton } from "@/components/occurrences/occurrence-list-states";
import { OccurrenceNotFound } from "@/components/occurrences/occurrence-not-found";
import { requireResidentPage } from "@/lib/auth/resident";
import { parseOccurrenceFilters, toOccurrenceQuery } from "@/lib/occurrences/filters";
import { parseOccurrenceNumber } from "@/lib/occurrences/occurrence-number";
import { occurrenceKeys, type Viewer } from "@/lib/occurrences/query-keys";
import { prefetch } from "@/lib/query-server";
import { toUrlSearchParams } from "@/lib/search-params";
import { getResidentOccurrence, listResidentOccurrenceComments } from "../data-access/occurrences";
import { ResidentOccurrenceDetail } from "./_components/resident-occurrence-detail";

export const metadata: Metadata = { title: "Detalhe da ocorrência" };

type DetailPageProps = PageProps<"/ocorrencias/[codigo]">;

export default function ResidentOccurrencePage(props: DetailPageProps) {
  return (
    <Suspense fallback={<OccurrenceListSkeleton />}>
      <Detail {...props} />
    </Suspense>
  );
}

async function Detail({ params, searchParams }: DetailPageProps) {
  const { codigo } = await params;
  const query = toOccurrenceQuery(parseOccurrenceFilters(toUrlSearchParams(await searchParams)));
  const { id } = await requireResidentPage(`/ocorrencias/${encodeURIComponent(codigo)}${query}`);
  const number = parseOccurrenceNumber(codigo);
  const backLink = <BackToListLink href={`/ocorrencias${query}`} />;
  if (number === null) {
    return (
      <>
        {backLink}
        <OccurrenceNotFound />
      </>
    );
  }

  const viewer: Viewer = { area: "morador", id };
  const state = await prefetch([
    { queryKey: occurrenceKeys.detail(viewer, number), queryFn: () => getResidentOccurrence(number) },
    {
      queryKey: occurrenceKeys.comments(viewer, number),
      queryFn: () => listResidentOccurrenceComments(number),
    },
  ]);
  return (
    <>
      {backLink}
      <HydrationBoundary state={state}>
        <ResidentOccurrenceDetail residentId={id} number={number} />
      </HydrationBoundary>
    </>
  );
}
