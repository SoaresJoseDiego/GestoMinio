"use client";

import { usePathname, useSearchParams } from "next/navigation";

/**
 * Filtros e página guardados no endereço.
 * Usa o histórico do navegador, que o Next sincroniza, para não refazer a página no servidor.
 */
export function useUrlParams() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /** Um valor vazio remove o parâmetro. */
  const setParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    const query = next.toString();
    window.history.pushState(null, "", query ? `${pathname}?${query}` : pathname);
  };

  return { searchParams, setParams };
}
