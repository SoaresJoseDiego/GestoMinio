export const PAGE_SIZE = 20;

const MAX_PAGE = 1_000_000;

/** Uma página de resultados. `page` é a página de fato entregue. */
export type Page<T> = { items: T[]; total: number; page: number };

/** Página do endereço; qualquer valor inválido vira a primeira. */
export function parsePage(value: string | null | undefined): number {
  if (!value || !/^[1-9]\d*$/.test(value)) return 1;
  const page = Number(value);
  return page <= MAX_PAGE ? page : 1;
}

/** Busca uma página e, se ela estiver além do fim, volta à primeira. */
export async function loadPage<T>(
  page: number,
  load: (offset: number) => Promise<{ items: T[]; total: number }>,
): Promise<Page<T>> {
  const result = await load((page - 1) * PAGE_SIZE);
  if (result.items.length > 0 || page === 1) return { ...result, page };
  return { ...(await load(0)), page: 1 };
}
