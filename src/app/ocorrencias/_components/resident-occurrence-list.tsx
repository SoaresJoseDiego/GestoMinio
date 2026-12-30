"use client";

import Link from "next/link";
import { FilterSelect } from "@/components/occurrences/filter-select";
import {
  NoOccurrences,
  OccurrenceListSkeleton,
} from "@/components/occurrences/occurrence-list-states";
import { useOccurrenceList } from "@/components/occurrences/use-occurrence-list";
import { LoadError } from "@/components/load-error";
import { PaginationFooter } from "@/components/pagination-footer";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_LABELS,
  OCCURRENCE_CATEGORIES,
  OCCURRENCE_STATUSES,
  STATUS_LABELS,
} from "@/lib/occurrences/constants";
import { toOccurrenceQuery } from "@/lib/occurrences/filters";
import type { ResidentOccurrenceListItem } from "@/lib/occurrences/types";
import { ResidentOccurrenceCard } from "./resident-occurrence-card";

/** Lista do morador, em cartões. Os filtros valem assim que escolhidos. */
export function ResidentOccurrenceList({ residentId }: { residentId: number }) {
  const { query, filters, hasFilters, setFilters, setPage, clearFilters } =
    useOccurrenceList<ResidentOccurrenceListItem>({ area: "morador", id: residentId });
  const { data, isError, isPlaceholderData, refetch } = query;

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <FilterSelect
          id="filter-status"
          label="Status"
          allLabel="Todos"
          options={OCCURRENCE_STATUSES}
          labels={STATUS_LABELS}
          value={filters.status}
          onChange={(status) => setFilters({ status })}
        />
        <FilterSelect
          id="filter-category"
          label="Categoria"
          allLabel="Todas"
          options={OCCURRENCE_CATEGORIES}
          labels={CATEGORY_LABELS}
          value={filters.category}
          onChange={(category) => setFilters({ category })}
        />
      </div>
      {isError ? (
        <LoadError
          title="Não foi possível carregar as ocorrências"
          onRetry={() => void refetch()}
        />
      ) : !data ? (
        <OccurrenceListSkeleton />
      ) : data.total === 0 ? (
        <NoOccurrences hasFilters={hasFilters} onClearFilters={clearFilters}>
          <Button asChild>
            <Link href="/ocorrencias/nova">Abrir a primeira ocorrência</Link>
          </Button>
        </NoOccurrences>
      ) : (
        <>
          <ul className="flex flex-col gap-4" aria-busy={isPlaceholderData}>
            {data.items.map((occurrence) => (
              <li key={occurrence.number}>
                <ResidentOccurrenceCard
                  occurrence={occurrence}
                  href={`/ocorrencias/${occurrence.number}${toOccurrenceQuery({ ...filters, page: data.page })}`}
                />
              </li>
            ))}
          </ul>
          <PaginationFooter page={data.page} total={data.total} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
