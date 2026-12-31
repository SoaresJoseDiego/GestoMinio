export type ActionErrorCode =
  | "unauthenticated"
  | "validation"
  | "conflict"
  | "rate_limited"
  | "unexpected";

export type ActionFailure = {
  ok: false;
  code: ActionErrorCode;
  /** Texto pronto para mostrar ao usuário. */
  message: string;
  /** Mensagens por campo do formulário. */
  fieldErrors?: Record<string, string>;
};

/** Resposta das Server Actions, que nunca lançam exceção para o navegador. */
export type ActionResult<T = undefined> = { ok: true; data: T } | ActionFailure;

export const UNEXPECTED_ERROR_MESSAGE =
  "Não foi possível concluir. Verifique sua conexão e tente de novo.";

/** Falha de uma Server Action, usada pelo TanStack Query no navegador. */
export class ActionError extends Error {
  readonly failure: ActionFailure;

  constructor(failure: ActionFailure) {
    super(failure.message);
    this.name = "ActionError";
    this.failure = failure;
  }
}

/** Devolve os dados da action ou lança `ActionError`. */
export async function unwrapAction<T>(result: Promise<ActionResult<T>>): Promise<T> {
  const settled = await result;
  if (!settled.ok) throw new ActionError(settled);
  return settled.data;
}

/** Se a action foi recusada porque a sessão terminou. */
export function isSessionOverError(error: unknown): boolean {
  return error instanceof ActionError && error.failure.code === "unauthenticated";
}

/** Mensagem para o usuário, sem detalhes técnicos. */
export function getErrorMessage(error: unknown): string {
  return error instanceof ActionError ? error.message : UNEXPECTED_ERROR_MESSAGE;
}
