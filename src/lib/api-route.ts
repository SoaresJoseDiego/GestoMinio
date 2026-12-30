import "server-only";
import { unstable_rethrow } from "next/navigation";
import { UnauthenticatedError } from "@/lib/auth/errors";
import { logServerError } from "@/lib/server-action";

const NO_STORE = { "Cache-Control": "private, no-store" };

/** Responde a uma leitura em JSON; `null` vira 404. */
export function respondJson<T>(scope: string, read: () => Promise<T>): Promise<Response> {
  return respond(scope, read, (data) => Response.json(data, { headers: NO_STORE }));
}

/** Entrega uma foto já conferida; `null` vira 404. */
export function respondPhoto(scope: string, read: () => Promise<Blob | null>): Promise<Response> {
  return respond(
    scope,
    read,
    (photo) =>
      new Response(photo, {
        headers: {
          ...NO_STORE,
          "Content-Type": "image/webp",
          "Content-Disposition": "inline",
          "X-Content-Type-Options": "nosniff",
        },
      }),
  );
}

/** Trata ausência de dados, falta de sessão e falhas. Nunca expõe detalhes do erro. */
async function respond<T>(
  scope: string,
  read: () => Promise<T>,
  toResponse: (data: NonNullable<T>) => Response,
): Promise<Response> {
  const refuse = (error: string, status: number) =>
    Response.json({ error }, { status, headers: NO_STORE });
  try {
    const data = await read();
    return data == null ? refuse("nao_encontrado", 404) : toResponse(data);
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UnauthenticatedError) return refuse("sem_sessao", 401);
    logServerError(scope, error);
    return refuse("indisponivel", 500);
  }
}
