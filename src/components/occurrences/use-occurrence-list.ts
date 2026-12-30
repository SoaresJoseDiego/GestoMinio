"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useUrlParams } from "@/hooks/use-url-params";
import { fetchJson } from "@/lib/api-client";
import {
  parseOccurrenceFilters,
  toOccurrenceQuery,
  type OccurrenceFilters,
} from "@/lib/occurrences/filters";
import {
  getOccurrencesApiPath,
  occurrenceKeys,
  type Viewer,
} from "@/lib/occurrences/query-keys";
import type { OccurrenceListItem } from "@/lib/occurrences/types";
import type { Page } from "@/lib/pagination";

/** Lista de ocorrências conforme os filtros do endereço. */
export function useOccurrenceList<T extends OccurrenceListItem>(viewer: Viewer) {
  const { searchParams, setParams } = useUrlParams();
  const filters = parseOccurrenceFilters(searchParams);
  const query = useQuery({
    queryKey: occurrenceKeys.list(viewer, filters),
    queryFn: ({ signal }) =>
      fetchJson<Page<T>>(`${getOccurrencesApiPath(viewer)}${toOccurrenceQuery(filters)}`, signal),
    placeholderData: keepPreviousData,
  });

  /** Mudar um filtro volta à primeira página. */
  const setFilters = (changes: Partial<Omit<OccurrenceFilters, "page">>) => {
    const next = { ...filters, ...changes };
    setParams({ status: next.status, categoria: next.category, pagina: null });
  };
  const setPage = (page: number) => setParams({ pagina: page > 1 ? String(page) : null });
  const clearFilters = () => setFilters({ status: null, category: null });

  return {
    query,
    filters,
    hasFilters: Boolean(filters.status || filters.category),
    setFilters,
    setPage,
    clearFilters,
  };
}
