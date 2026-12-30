import type { Metadata } from "next";
import { HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { BackToListLink } from "@/components/occurrences/back-to-list-link";
import { OccurrenceListSkeleton } from "@/components/occurrences/occurrence-list-states";
import { OccurrenceNotFound } from "@/components/occurrences/occurrence-not-found";
import { requireStaffPage } from "@/lib/auth/staff";
import { parseOccurrenceFilters, toOccurrenceQuery } from "@/lib/occurrences/filters";
import { parseOccurrenceNumber } from "@/lib/occurrences/occurrence-number";
import { occurrenceKeys, type Viewer } from "@/lib/occurrences/query-keys";
import { prefetch } from "@/lib/query-server";
import { toUrlSearchParams } from "@/lib/search-params";
import { getStaffOccurrence, listStaffOccurrenceComments } from "../data-access/occurrences";
import { StaffOccurrenceDetail } from "./_components/staff-occurrence-detail";

export const metadata: Metadata = { title: "Detalhe da ocorrência" };

type DetailPageProps = PageProps<"/dashboard/ocorrencias/[codigo]">;

export default function StaffOccurrencePage(props: DetailPageProps) {
  return (
    <Suspense fallback={<OccurrenceListSkeleton />}>
      <Detail {...props} />
    </Suspense>
  );
}

async function Detail({ params, searchParams }: DetailPageProps) {
  const { codigo } = await params;
  const query = toOccurrenceQuery(parseOccurrenceFilters(toUrlSearchParams(await searchParams)));
  const { id } = await requireStaffPage(`/dashboard/ocorrencias/${encodeURIComponent(codigo)}${query}`);
  const number = parseOccurrenceNumber(codigo);
  const backLink = <BackToListLink href={`/dashboard/ocorrencias${query}`} />;
  if (number === null) {
    return (
      <>
        {backLink}
        <OccurrenceNotFound />
      </>
    );
  }

  const viewer: Viewer = { area: "equipe", id };
  const state = await prefetch([
    { queryKey: occurrenceKeys.detail(viewer, number), queryFn: () => getStaffOccurrence(number) },
    {
      queryKey: occurrenceKeys.comments(viewer, number),
      queryFn: () => listStaffOccurrenceComments(number),
    },
  ]);
  return (
    <>
      {backLink}
      <HydrationBoundary state={state}>
        <StaffOccurrenceDetail staffId={id} number={number} />
      </HydrationBoundary>
    </>
  );
}
