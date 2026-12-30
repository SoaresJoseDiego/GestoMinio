"use client";

import { LoadError } from "@/components/load-error";
import {
  NoOccurrences,
  OccurrenceListSkeleton,
} from "@/components/occurrences/occurrence-list-states";
import { useOccurrenceList } from "@/components/occurrences/use-occurrence-list";
import { PaginationFooter } from "@/components/pagination-footer";
import { Card } from "@/components/ui/card";
import { toOccurrenceQuery } from "@/lib/occurrences/filters";
import type { OccurrenceListItem } from "@/lib/occurrences/types";
import { OccurrenceFiltersForm } from "./occurrence-filters-form";
import { OccurrencesTable } from "./occurrences-table";

/** Filtros e tabela de ocorrências da equipe. */
export function StaffOccurrenceList({ staffId }: { staffId: string }) {
  const { query, filters, hasFilters, setFilters, setPage, clearFilters } =
    useOccurrenceList<OccurrenceListItem>({ area: "equipe", id: staffId });
  const { data, isError, isPlaceholderData, refetch } = query;

  return (
    <>
      <OccurrenceFiltersForm
        status={filters.status}
        category={filters.category}
        onApply={setFilters}
      />
      <Card className="gap-0 py-0" aria-busy={isPlaceholderData}>
        {isError ? (
          <LoadError
            title="Não foi possível carregar as ocorrências"
            onRetry={() => void refetch()}
          />
        ) : !data ? (
          <OccurrenceListSkeleton />
        ) : data.total === 0 ? (
          <NoOccurrences hasFilters={hasFilters} onClearFilters={clearFilters} />
        ) : (
          <>
            <OccurrencesTable
              occurrences={data.items}
              query={toOccurrenceQuery({ ...filters, page: data.page })}
            />
            <div className="border-t p-4">
              <PaginationFooter page={data.page} total={data.total} onPageChange={setPage} />
            </div>
          </>
        )}
      </Card>
    </>
  );
}
