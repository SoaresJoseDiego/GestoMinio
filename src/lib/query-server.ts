import "server-only";
import { dehydrate, QueryClient, type QueryKey } from "@tanstack/react-query";

/**
 * Carrega a primeira leitura no servidor. Chame só depois de conferir a sessão.
 * Se falhar, a tela abre sem os dados e o navegador tenta de novo.
 */
export async function prefetch<T>(queryKey: QueryKey, queryFn: () => Promise<T>) {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({ queryKey, queryFn });
  return dehydrate(queryClient);
}
