import type { Metadata } from "next";
import { HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { OccurrenceListSkeleton } from "@/components/occurrences/occurrence-list-states";
import { requireStaffPage } from "@/lib/auth/staff";
import { parseOccurrenceFilters, toOccurrenceQuery } from "@/lib/occurrences/filters";
import { occurrenceKeys, type Viewer } from "@/lib/occurrences/query-keys";
import { prefetch } from "@/lib/query-server";
import { toUrlSearchParams } from "@/lib/search-params";
import { PageHeading } from "../_components/page-heading";
import { OccurrenceTotals } from "./_components/occurrence-totals";
import { StaffOccurrenceList } from "./_components/staff-occurrence-list";
import { getOccurrenceTotals, listStaffOccurrences } from "./data-access/occurrences";

export const metadata: Metadata = { title: "Ocorrências" };

export default function StaffOccurrencesPage({
  searchParams,
}: PageProps<"/dashboard/ocorrencias">) {
  return (
    <>
      <PageHeading
        title="Gestão de Ocorrências"
        description="Acompanhe e gerencie as solicitações do condomínio."
      />
      <Suspense fallback={<OccurrenceListSkeleton />}>
        <StaffOccurrences searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function StaffOccurrences({
  searchParams,
}: Pick<PageProps<"/dashboard/ocorrencias">, "searchParams">) {
  const filters = parseOccurrenceFilters(toUrlSearchParams(await searchParams));
  const staff = await requireStaffPage(`/dashboard/ocorrencias${toOccurrenceQuery(filters)}`);
  const viewer: Viewer = { area: "equipe", id: staff.id };
  const state = await prefetch([
    {
      queryKey: occurrenceKeys.list(viewer, filters),
      queryFn: () => listStaffOccurrences(filters),
    },
    { queryKey: occurrenceKeys.totals(viewer), queryFn: getOccurrenceTotals },
  ]);

  return (
    <HydrationBoundary state={state}>
      <OccurrenceTotals staffId={staff.id} />
      <StaffOccurrenceList staffId={staff.id} />
    </HydrationBoundary>
  );
}
