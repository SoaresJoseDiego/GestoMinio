"use client";

import { useQuery } from "@tanstack/react-query";
import { ApiError, fetchJson } from "@/lib/api-client";
import {
  getOccurrencesApiPath,
  occurrenceKeys,
  type Viewer,
} from "@/lib/occurrences/query-keys";
import type { OccurrenceDetailData } from "@/lib/occurrences/types";

/** Detalhe de uma ocorrência; `null` quando ela não existe. */
export function useOccurrence<T extends OccurrenceDetailData>(viewer: Viewer, number: number) {
  return useQuery({
    queryKey: occurrenceKeys.detail(viewer, number),
    queryFn: async ({ signal }) => {
      try {
        return await fetchJson<T>(`${getOccurrencesApiPath(viewer)}/${number}`, signal);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
  });
}
