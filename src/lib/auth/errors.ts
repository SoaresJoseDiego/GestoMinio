/** Não há sessão válida para a área pedida. */
export class UnauthenticatedError extends Error {
  constructor() {
    super("Sessão ausente ou expirada");
    this.name = "UnauthenticatedError";
  }
}
