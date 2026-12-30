import "server-only";
import { dehydrate, QueryClient, type QueryKey } from "@tanstack/react-query";

type Read = { queryKey: QueryKey; queryFn: () => Promise<unknown> };

/**
 * Carrega as primeiras leituras no servidor. Chame só depois de conferir a sessão.
 * Se uma falhar, a tela abre sem ela e o navegador tenta de novo; as demais não são afetadas.
 */
export async function prefetch(reads: Read[]) {
  const queryClient = new QueryClient();
  await Promise.all(reads.map((read) => queryClient.prefetchQuery(read)));
  return dehydrate(queryClient);
}
