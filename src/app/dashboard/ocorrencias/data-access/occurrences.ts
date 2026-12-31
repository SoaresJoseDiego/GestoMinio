import "server-only";
import { requireStaff } from "@/lib/auth/staff";
import { queryComments } from "@/lib/occurrences/comments";
import type { OccurrenceFilters } from "@/lib/occurrences/filters";
import {
  queryOccurrenceWithContact,
  readOccurrencePhoto,
} from "@/lib/occurrences/get-occurrence";
import { queryOccurrences } from "@/lib/occurrences/list-occurrences";
import { queryOccurrenceTotals } from "@/lib/occurrences/totals";
import type {
  CommentData,
  OccurrenceListItem,
  OccurrenceTotalsData,
  StaffOccurrenceDetailData,
} from "@/lib/occurrences/types";
import type { Page } from "@/lib/pagination";

export async function listStaffOccurrences(
  filters: OccurrenceFilters,
): Promise<Page<OccurrenceListItem>> {
  await requireStaff();
  return queryOccurrences(filters);
}

export async function getStaffOccurrence(
  number: number,
): Promise<StaffOccurrenceDetailData | null> {
  await requireStaff();
  return queryOccurrenceWithContact(number);
}

export async function getStaffOccurrencePhoto(number: number): Promise<Blob | null> {
  await requireStaff();
  return readOccurrencePhoto(number);
}

export async function listStaffOccurrenceComments(number: number): Promise<CommentData[] | null> {
  const { id } = await requireStaff();
  return queryComments(number, { type: "staff", id });
}

/** Totais dos cartões, sem relação com os filtros da lista (RN16). */
export async function getOccurrenceTotals(): Promise<OccurrenceTotalsData> {
  await requireStaff();
  return queryOccurrenceTotals();
}
