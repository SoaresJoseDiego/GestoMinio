import { parsePage } from "@/lib/pagination";
import {
  OCCURRENCE_CATEGORIES,
  OCCURRENCE_STATUSES,
  type OccurrenceCategory,
  type OccurrenceStatus,
} from "./constants";

/** Nulo significa "Todos". */
export type OccurrenceFilters = {
  status: OccurrenceStatus | null;
  category: OccurrenceCategory | null;
  page: number;
};

const pick = <T extends string>(options: readonly T[], value: string | null) =>
  options.find((option) => option === value) ?? null;

/** Lê os filtros do endereço, no servidor e no navegador. Valor desconhecido vira "Todos". */
export function parseOccurrenceFilters(params: URLSearchParams): OccurrenceFilters {
  return {
    status: pick(OCCURRENCE_STATUSES, params.get("status")),
    category: pick(OCCURRENCE_CATEGORIES, params.get("categoria")),
    page: parsePage(params.get("pagina")),
  };
}

/** Endereço com os filtros, sem os que estão no valor padrão. */
export function toOccurrenceQuery({ status, category, page }: OccurrenceFilters): string {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (category) params.set("categoria", category);
  if (page > 1) params.set("pagina", String(page));
  const query = params.toString();
  return query && `?${query}`;
}
