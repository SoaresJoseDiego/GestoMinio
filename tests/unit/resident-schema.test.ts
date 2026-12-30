import { parseResidentFilters } from "@/app/dashboard/moradores/types";
import { formatPhone } from "@/lib/formatters";
import { loadPage, parsePage } from "@/lib/pagination";
import { residentSchema } from "@/lib/schemas/resident";

const VALID = {
  fullName: "  Ana   Souza ",
  email: " ANA@Exemplo.com ",
  tower: "A",
  apartment: "101",
  phone: "(11) 99999-8888",
};

const messageFor = (changes: Partial<typeof VALID>) =>
  residentSchema.safeParse({ ...VALID, ...changes }).error?.issues[0].message;

test("normaliza nome, email e telefone", () => {
  expect(residentSchema.parse(VALID)).toEqual({
    fullName: "Ana Souza", email: "ana@exemplo.com", tower: "A", apartment: "101", phone: "11999998888",
  });
  expect(residentSchema.parse({ ...VALID, phone: "+55 11 3333-4444" }).phone).toBe("1133334444");
});

test.each([
  [{ fullName: "" }, "Informe o nome completo."],
  [{ fullName: "Ana" }, "Informe nome e sobrenome."],
  [{ email: "ana" }, "Informe um email válido."],
  [{ tower: "  " }, "Informe a torre."],
  [{ apartment: "--" }, "Use letras ou números."],
  [{ apartment: "1".repeat(21) }, "Use até 20 caracteres."],
  [{ phone: "" }, "Informe o telefone."],
  [{ phone: "119999888" }, "Informe o DDD e o número, com 10 ou 11 dígitos."],
  [{ phone: "119999988887" }, "Informe o DDD e o número, com 10 ou 11 dígitos."],
])("recusa %j", (changes, message) => expect(messageFor(changes)).toBe(message));

test("aceita nomes com acento, inicial e hífen", () => {
  for (const fullName of ["Érica D. Ávila", "Zé Ó", "Ana-Lu Sá"]) {
    expect(messageFor({ fullName })).toBeUndefined();
  }
});

test("formata telefone fixo e celular", () => {
  expect(formatPhone("1133334444")).toBe("(11) 3333-4444");
  expect(formatPhone("11999998888")).toBe("(11) 99999-8888");
});

test.each([[null, 1], ["0", 1], ["-1", 1], ["2.5", 1], ["abc", 1], ["1e3", 1], ["99999999999", 1], ["3", 3]])(
  "página %p vira %i", (value, expected) => expect(parsePage(value)).toBe(expected),
);

test("página além do fim volta à primeira", async () => {
  const load = jest.fn(async (offset: number) =>
    offset === 0 ? { items: ["a"], total: 1 } : { items: [], total: 0 });
  await expect(loadPage(9, load)).resolves.toEqual({ items: ["a"], total: 1, page: 1 });
});

test("lê busca e página do endereço", () => {
  expect(parseResidentFilters(new URLSearchParams("busca=%20ana%20&pagina=x"))).toEqual({ term: "ana", page: 1 });
});
