import "server-only";
import { requireResident } from "@/lib/auth/resident";
import type { OccurrenceFilters } from "@/lib/occurrences/filters";
import { queryOccurrencesWithAuthorName } from "@/lib/occurrences/list-occurrences";
import type { ResidentOccurrenceListItem } from "@/lib/occurrences/types";
import type { Page } from "@/lib/pagination";

/** Todas as ocorrências, sem contato nem apartamento de ninguém (RN03). */
export async function listResidentOccurrences(
  filters: OccurrenceFilters,
): Promise<Page<ResidentOccurrenceListItem>> {
  await requireResident();
  return queryOccurrencesWithAuthorName(filters);
}
