import type { OccurrenceFilters } from "./filters";

/** Área e usuário abrem toda chave, para que o cache nunca passe de uma pessoa a outra. */
export type Viewer = { area: "equipe" | "morador"; id: string | number };

const root = (viewer: Viewer) => [viewer.area, viewer.id, "ocorrencias"] as const;

export const occurrenceKeys = {
  list: (viewer: Viewer, filters: OccurrenceFilters) =>
    [...root(viewer), "lista", filters] as const,
  detail: (viewer: Viewer, number: number) => [...root(viewer), "detalhe", number] as const,
  comments: (viewer: Viewer, number: number) =>
    [...root(viewer), "comentarios", number] as const,
  totals: (viewer: Viewer) => [...root(viewer), "totais"] as const,
};

/** Endereço das leituras de cada área. */
export const getOccurrencesApiPath = (viewer: Viewer) => `/api/${viewer.area}/ocorrencias`;
