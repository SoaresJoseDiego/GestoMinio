import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  OCCURRENCE_CATEGORIES,
  OCCURRENCE_STATUSES,
  STATUS_LABELS,
} from "@/lib/occurrences/constants";

test("status seguem os nomes do PRD", () => {
  expect(OCCURRENCE_STATUSES.map((status) => STATUS_LABELS[status])).toEqual([
    "Aberta",
    "Em andamento",
    "Resolvida",
    "Cancelada",
  ]);
});

test("categorias seguem os nomes do PRD, cada uma com um ícone próprio", () => {
  expect(OCCURRENCE_CATEGORIES.map((category) => CATEGORY_LABELS[category])).toEqual([
    "Manutenção",
    "Limpeza",
    "Segurança",
    "Barulho",
    "Área comum",
    "Outros",
  ]);
  expect(new Set(Object.values(CATEGORY_ICONS)).size).toBe(OCCURRENCE_CATEGORIES.length);
});
