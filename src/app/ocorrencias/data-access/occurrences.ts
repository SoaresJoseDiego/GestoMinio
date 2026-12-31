import "server-only";
import { requireResident } from "@/lib/auth/resident";
import { queryComments } from "@/lib/occurrences/comments";
import type { OccurrenceFilters } from "@/lib/occurrences/filters";
import { queryOccurrence, readOccurrencePhoto } from "@/lib/occurrences/get-occurrence";
import { queryOccurrencesWithAuthorName } from "@/lib/occurrences/list-occurrences";
import type {
  CommentData,
  OccurrenceDetailData,
  ResidentOccurrenceListItem,
} from "@/lib/occurrences/types";
import type { Page } from "@/lib/pagination";

/** Todas as ocorrências, sem contato nem apartamento de ninguém (RN03). */
export async function listResidentOccurrences(
  filters: OccurrenceFilters,
): Promise<Page<ResidentOccurrenceListItem>> {
  await requireResident();
  return queryOccurrencesWithAuthorName(filters);
}

export async function getResidentOccurrence(number: number): Promise<OccurrenceDetailData | null> {
  await requireResident();
  return queryOccurrence(number);
}

export async function getResidentOccurrencePhoto(number: number): Promise<Blob | null> {
  await requireResident();
  return readOccurrencePhoto(number);
}

export async function listResidentOccurrenceComments(
  number: number,
): Promise<CommentData[] | null> {
  const { id } = await requireResident();
  return queryComments(number, { type: "resident", id });
}
