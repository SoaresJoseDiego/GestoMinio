import "server-only";
import { loadPage, PAGE_SIZE } from "@/lib/pagination";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OccurrenceCategory, OccurrenceStatus } from "./constants";
import type { OccurrenceFilters } from "./filters";
import type { OccurrenceListItem } from "./types";

/** Código do PostgREST para uma página além do fim. */
const PAGE_OUT_OF_RANGE = "PGRST103";

const BASE_COLUMNS = "number, title, category, location, status, created_at";

type OccurrenceRow = {
  number: number;
  title: string;
  category: string;
  location: string;
  status: string;
  created_at: string;
};

/** O banco só aceita os valores das listas fixas, daí a conversão. */
export function toListItem(row: OccurrenceRow): OccurrenceListItem {
  return {
    number: row.number,
    title: row.title,
    category: row.category as OccurrenceCategory,
    location: row.location,
    status: row.status as OccurrenceStatus,
    createdAt: row.created_at,
  };
}

function buildListQuery<Columns extends string>(
  columns: Columns,
  { status, category }: OccurrenceFilters,
  offset: number,
) {
  let query = createAdminClient().from("occurrences").select(columns, { count: "exact" });
  if (status) query = query.eq("status", status);
  if (category) query = query.eq("category", category);
  return query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1);
}

type ListResponse<Row> = {
  data: Row[] | null;
  count: number | null;
  error: { code: string } | null;
};

function readPage<Row, Item>({ data, count, error }: ListResponse<Row>, toItem: (row: Row) => Item) {
  if (error?.code === PAGE_OUT_OF_RANGE) return { items: [], total: 0 };
  if (error || !data) throw new Error(`Falha ao listar ocorrências: ${error?.code}`);
  return { items: data.map(toItem), total: count ?? 0 };
}

/** Página de ocorrências sem nenhum dado do autor. Confira a sessão antes de chamar. */
export function queryOccurrences(filters: OccurrenceFilters) {
  return loadPage(filters.page, async (offset) =>
    readPage(await buildListQuery(BASE_COLUMNS, filters, offset), toListItem),
  );
}

/** Página de ocorrências com o nome do autor, e nada mais dele. Confira a sessão antes. */
export function queryOccurrencesWithAuthorName(filters: OccurrenceFilters) {
  return loadPage(filters.page, async (offset) =>
    readPage(
      await buildListQuery(`${BASE_COLUMNS}, residents(full_name)`, filters, offset),
      (row) => ({ ...toListItem(row), authorName: getAuthorName(row.residents) }),
    ),
  );
}

export const STAFF_AUTHOR_NAME = "Equipe do condomínio";

/** Morador aparece pelo nome; funcionário, como equipe (RN14). */
export function getAuthorName(resident: { full_name: string } | null): string {
  return resident?.full_name ?? STAFF_AUTHOR_NAME;
}
