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

test.each([
  ["sem configuração", undefined],
  ["com o cabeçalho ausente", "x-real-ip"],
])("em produção, %s, recusa em vez de bloquear todos juntos", (_name, trustedHeader) => {
  const env = jest.replaceProperty(process, "env", { ...process.env, NODE_ENV: "production" });
  expect(() => getClientAddress(createHeaders({}), trustedHeader)).toThrow("CLIENT_IP_HEADER");
  env.restore();
});
