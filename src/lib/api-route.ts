import "server-only";
import { unstable_rethrow } from "next/navigation";
import { UnauthenticatedError } from "@/lib/auth/errors";
import { logServerError } from "@/lib/server-action";

const NO_STORE = { "Cache-Control": "private, no-store" };

/** Responde a uma leitura em JSON; `null` vira 404. Nunca expõe detalhes da falha. */
export async function respondJson<T>(scope: string, read: () => Promise<T>): Promise<Response> {
  try {
    const data = await read();
    if (data === null) return Response.json({ error: "nao_encontrado" }, { status: 404, headers: NO_STORE });
    return Response.json(data, { headers: NO_STORE });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UnauthenticatedError) {
      return Response.json({ error: "sem_sessao" }, { status: 401, headers: NO_STORE });
    }
    logServerError(scope, error);
    return Response.json({ error: "indisponivel" }, { status: 500, headers: NO_STORE });
  }
}
