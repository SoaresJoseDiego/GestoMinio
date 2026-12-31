import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { getServerEnv } from "@/lib/env";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Se o pedido traz o CRON_SECRET. Sem o segredo configurado, recusa todos. */
export function isScheduledTask(request: Request): boolean {
  const secret = getServerEnv().CRON_SECRET;
  if (!secret) return false;
  // O hash iguala os tamanhos, exigência da comparação em tempo constante.
  return timingSafeEqual(
    digest(request.headers.get("authorization") ?? ""),
    digest(`Bearer ${secret}`),
  );
}
