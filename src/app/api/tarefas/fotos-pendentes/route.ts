import { isScheduledTask } from "@/lib/auth/scheduled-task";
import { removeAllExpiredPendingPhotos } from "@/lib/occurrences/photos";
import { logServerError } from "@/lib/server-action";

/** Limpeza das fotos abandonadas, chamada de hora em hora pelo pg_cron (migration 09). */
export async function POST(request: Request): Promise<Response> {
  try {
    if (!isScheduledTask(request)) return Response.json({ error: "sem_acesso" }, { status: 401 });
    return Response.json({ removed: await removeAllExpiredPendingPhotos() });
  } catch (error) {
    logServerError("limpar-fotos-pendentes", error);
    return Response.json({ error: "indisponivel" }, { status: 500 });
  }
}
