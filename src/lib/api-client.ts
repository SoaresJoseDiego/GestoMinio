/** Falha de leitura vinda de um Route Handler. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Leitura recusada: ${status}`);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Lê um Route Handler da aplicação. */
export async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, cache: "no-store" });
  if (!response.ok) throw new ApiError(response.status);
  return (await response.json()) as T;
}
