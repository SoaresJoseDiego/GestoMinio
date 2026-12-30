import "server-only";
import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";
import {
  UNEXPECTED_ERROR_MESSAGE,
  type ActionFailure,
  type ActionResult,
} from "@/lib/action-result";
import { UnauthenticatedError } from "@/lib/auth/errors";

/** Registra a falha no servidor sem os dados enviados pelo usuário. */
export function logServerError(scope: string, error: unknown) {
  const summary = error instanceof Error ? `${error.name}: ${error.message}` : "erro desconhecido";
  console.error(`[${scope}] ${summary}`);
}

/** Executa uma action e converte exceções em uma resposta compreensível. */
export async function runAction<T>(
  scope: string,
  action: () => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  try {
    return await action();
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UnauthenticatedError) {
      return {
        ok: false,
        code: "unauthenticated",
        message: "Sua sessão terminou. Entre de novo para continuar.",
      };
    }
    logServerError(scope, error);
    return { ok: false, code: "unexpected", message: UNEXPECTED_ERROR_MESSAGE };
  }
}

/** Primeira mensagem de cada campo recusado pelo Zod. */
export function toValidationFailure(error: z.ZodError): ActionFailure {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path.join(".");
    fieldErrors[field] ??= issue.message;
  }
  return { ok: false, code: "validation", message: "Confira os campos destacados.", fieldErrors };
}
