import { getClientAddress } from "@/lib/client-address";

const createHeaders = (values: Record<string, string>) =>
  ({ get: (name: string) => values[name] ?? null }) as Headers;

test.each([
  ["sem configuração, ignora os cabeçalhos", { "x-forwarded-for": "1.1.1.1", "x-real-ip": "2.2.2.2" }, undefined, "compartilhado"],
  ["ignora o que o visitante acrescentou", { "x-forwarded-for": "9.9.9.9, 1.1.1.1" }, "x-forwarded-for", "1.1.1.1"],
  ["usa só o cabeçalho configurado", { "x-forwarded-for": "9.9.9.9", "x-real-ip": "1.1.1.1" }, "x-real-ip", "1.1.1.1"],
  ["cabeçalho ausente cai no limite comum", {}, "x-real-ip", "compartilhado"],
])("%s", (_name, values, trustedHeader, expected) => {
  expect(getClientAddress(createHeaders(values as Record<string, string>), trustedHeader)).toBe(expected);
});
