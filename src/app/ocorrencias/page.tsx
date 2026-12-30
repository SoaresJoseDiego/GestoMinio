import type { Metadata } from "next";
import Link from "next/link";
import { HydrationBoundary } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { Suspense } from "react";
import { OccurrenceListSkeleton } from "@/components/occurrences/occurrence-list-states";
import { Button } from "@/components/ui/button";
import { requireResidentPage } from "@/lib/auth/resident";
import { parseOccurrenceFilters, toOccurrenceQuery } from "@/lib/occurrences/filters";
import { occurrenceKeys } from "@/lib/occurrences/query-keys";
import { prefetch } from "@/lib/query-server";
import { toUrlSearchParams } from "@/lib/search-params";
import { ResidentOccurrenceList } from "./_components/resident-occurrence-list";
import { listResidentOccurrences } from "./data-access/occurrences";

export const metadata: Metadata = { title: "Ocorrências" };

export default function ResidentOccurrencesPage({ searchParams }: PageProps<"/ocorrencias">) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-headline-lg">Ocorrências</h1>
        <Button asChild>
          <Link href="/ocorrencias/nova">
            <PlusIcon data-icon="inline-start" />
            Nova ocorrência
          </Link>
        </Button>
      </div>
      <Suspense fallback={<OccurrenceListSkeleton />}>
        <ResidentOccurrences searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ResidentOccurrences({
  searchParams,
}: Pick<PageProps<"/ocorrencias">, "searchParams">) {
  const filters = parseOccurrenceFilters(toUrlSearchParams(await searchParams));
  const resident = await requireResidentPage(`/ocorrencias${toOccurrenceQuery(filters)}`);
  const state = await prefetch([
    {
      queryKey: occurrenceKeys.list({ area: "morador", id: resident.id }, filters),
      queryFn: () => listResidentOccurrences(filters),
    },
  ]);

  return (
    <HydrationBoundary state={state}>
      <ResidentOccurrenceList residentId={resident.id} />
    </HydrationBoundary>
  );
}
