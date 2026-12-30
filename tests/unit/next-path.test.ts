import { getSafeNextPath } from "@/lib/auth/next-path";

test.each([
  ["/dashboard/moradores?busca=ana&pagina=2", "/dashboard/moradores?busca=ana&pagina=2"],
  ["/dashboard", "/dashboard"],
  [undefined, "/dashboard"],
  [["/dashboard/moradores"], "/dashboard"],
  ["https://malicioso.com/dashboard", "/dashboard"],
  ["//malicioso.com/dashboard", "/dashboard"],
  ["/\\malicioso.com/dashboard", "/dashboard"],
  ["/dashboard/../ocorrencias", "/dashboard"],
  ["/dashboard-falso", "/dashboard"],
  ["/ocorrencias", "/dashboard"],
  ["javascript:alert(1)", "/dashboard"],
])("next %p leva a %s", (value, expected) => {
  expect(getSafeNextPath(value, "/dashboard")).toBe(expected);
});
