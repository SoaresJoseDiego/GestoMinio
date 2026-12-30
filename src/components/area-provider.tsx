"use client";

import { useState, type ReactNode } from "react";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ActionError } from "@/lib/action-result";
import { ApiError } from "@/lib/api-client";

const STALE_TIME_IN_MS = 5_000;
const MAX_RETRIES = 1;

type AreaProviderProps = {
  /** Página de entrada da área, usada quando a sessão termina. */
  entryPath: "/" | "/login";
  children: ReactNode;
};

/**
 * Cache de dados de uma área e tratamento único de sessão encerrada.
 * Em leitura, volta à entrada. Em envio, avisa antes, para o texto digitado não se perder.
 */
export function AreaProvider({ entryPath, children }: AreaProviderProps) {
  const [isSessionOver, setIsSessionOver] = useState(false);

  // Navegação completa: descarta o cache da sessão anterior.
  const goToEntry = () => {
    const current = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`${entryPath}?next=${encodeURIComponent(current)}`);
  };

  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => {
            if (error instanceof ApiError && error.status === 401) goToEntry();
          },
        }),
        mutationCache: new MutationCache({
          onError: (error) => {
            if (error instanceof ActionError && error.failure.code === "unauthenticated") {
              setIsSessionOver(true);
            }
          },
        }),
        // Sem internet, o padrão é esperar a conexão voltar. Aqui a falha aparece na hora.
        defaultOptions: {
          mutations: { networkMode: "always" },
          queries: {
            networkMode: "always",
            staleTime: STALE_TIME_IN_MS,
            retry: (failureCount, error) => {
              const isRefused = error instanceof ApiError && error.status < 500;
              return !isRefused && failureCount < MAX_RETRIES;
            },
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <AlertDialog open={isSessionOver} onOpenChange={setIsSessionOver}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sua sessão terminou</AlertDialogTitle>
            <AlertDialogDescription>
              Nada foi enviado. Se quiser guardar o que escreveu, volte à tela e copie o texto
              antes de entrar de novo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar à tela</AlertDialogCancel>
            <AlertDialogAction onClick={goToEntry}>Entrar de novo</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </QueryClientProvider>
  );
}
