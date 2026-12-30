import { formatDate, formatDateTime, formatOccurrenceCode } from "@/lib/formatters";
import { parseOccurrenceFilters, toOccurrenceQuery } from "@/lib/occurrences/filters";

const parse = (query: string) => parseOccurrenceFilters(new URLSearchParams(query));

test("lê os filtros combinados e os devolve ao endereço", () => {
  const filters = parse("status=aberta&categoria=limpeza&pagina=2");
  expect(filters).toEqual({ status: "aberta", category: "limpeza", page: 2 });
  expect(toOccurrenceQuery(filters)).toBe("?status=aberta&categoria=limpeza&pagina=2");
});

test("valor desconhecido vira Todos e página inválida vira a primeira", () => {
  const filters = parse("status=arquivada&categoria=toString&pagina=-3");
  expect(filters).toEqual({ status: null, category: null, page: 1 });
  expect(toOccurrenceQuery(filters)).toBe("");
});

test("formata código e data no horário de Brasília", () => {
  expect(formatOccurrenceCode(1042)).toBe("#OC-1042");
  expect(formatDate("2023-10-25T01:30:00Z")).toBe("24 out 2023");
  expect(formatDateTime("2023-10-25T01:30:00Z")).toBe("24 out 2023, 22:30");
});
