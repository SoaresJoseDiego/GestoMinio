import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAuthorName, toListItem } from "./list-occurrences";
import { downloadPhoto } from "./photos";
import type { OccurrenceDetailData, StaffOccurrenceDetailData } from "./types";

const DETAIL_COLUMNS =
  "number, title, description, category, location, status, status_version, status_changed_at, created_at, photo_path";

type DetailRow = Parameters<typeof toListItem>[0] & {
  description: string;
  status_changed_at: string | null;
  photo_path: string | null;
  residents: { full_name: string } | null;
};

const toDetail = (row: DetailRow): OccurrenceDetailData => ({
  ...toListItem(row),
  description: row.description,
  hasPhoto: row.photo_path !== null,
  authorName: getAuthorName(row.residents),
  statusChangedAt: row.status_changed_at,
});

/** Detalhe sem contato do autor, para moradores. Confira a sessão antes de chamar. */
export async function queryOccurrence(number: number): Promise<OccurrenceDetailData | null> {
  const { data, error } = await createAdminClient()
    .from("occurrences")
    .select(`${DETAIL_COLUMNS}, residents(full_name)`)
    .eq("number", number)
    .maybeSingle();
  if (error) throw new Error(`Falha ao carregar a ocorrência: ${error.code}`);
  return data && toDetail(data);
}

/** Detalhe com o contato do autor, só para a equipe. Confira a sessão antes de chamar. */
export async function queryOccurrenceWithContact(
  number: number,
): Promise<StaffOccurrenceDetailData | null> {
  const { data, error } = await createAdminClient()
    .from("occurrences")
    .select(`${DETAIL_COLUMNS}, residents(full_name, tower, apartment, email, phone)`)
    .eq("number", number)
    .maybeSingle();
  if (error) throw new Error(`Falha ao carregar a ocorrência: ${error.code}`);
  if (!data) return null;
  const { residents: author } = data;
  return {
    ...toDetail(data),
    statusVersion: data.status_version,
    contact: author && {
      tower: author.tower,
      apartment: author.apartment,
      email: author.email,
      phone: author.phone,
    },
  };
}

/** Conteúdo da foto, ou nulo se não houver. Confira a sessão antes de chamar. */
export async function readOccurrencePhoto(number: number): Promise<Blob | null> {
  const { data, error } = await createAdminClient()
    .from("occurrences")
    .select("photo_path")
    .eq("number", number)
    .maybeSingle();
  if (error) throw new Error(`Falha ao localizar a foto: ${error.code}`);
  return data?.photo_path ? downloadPhoto(data.photo_path) : null;
}
