import "server-only";
import { requireStaff } from "@/lib/auth/staff";
import type { OccurrenceFilters } from "@/lib/occurrences/filters";
import { queryOccurrences } from "@/lib/occurrences/list-occurrences";
import type { OccurrenceListItem } from "@/lib/occurrences/types";
import type { Page } from "@/lib/pagination";

export async function listStaffOccurrences(
  filters: OccurrenceFilters,
): Promise<Page<OccurrenceListItem>> {
  await requireStaff();
  return queryOccurrences(filters);
}
