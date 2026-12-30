export type AreaPath = "/dashboard" | "/ocorrencias";

const PLACEHOLDER_ORIGIN = "http://interno.invalid";

/**
 * Aceita só um caminho interno da própria área; qualquer outro valor vira a página inicial dela.
 * Evita que um link adulterado leve a outro site depois da entrada.
 */
export function getSafeNextPath(value: unknown, area: AreaPath): string {
  if (typeof value !== "string" || !value.startsWith("/")) return area;
  let url: URL;
  try {
    url = new URL(value, PLACEHOLDER_ORIGIN);
  } catch {
    return area;
  }
  const isInArea = url.pathname === area || url.pathname.startsWith(`${area}/`);
  if (url.origin !== PLACEHOLDER_ORIGIN || !isInArea) return area;
  return `${url.pathname}${url.search}`;
}
