import "server-only";
import { createHash } from "node:crypto";
import type { ActionFailure } from "@/lib/action-result";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Author } from "./occurrences/author";

/** Ao atingir `max`, a chave fica bloqueada por `minutes`. Cada nome conta separado dos outros. */
const LIMITS = {
  "entrada-morador": { max: 10, minutes: 10 },
  "entrada-equipe": { max: 10, minutes: 10 },
  foto: { max: 20, minutes: 60 },
  ocorrencia: { max: 20, minutes: 60 },
  comentario: { max: 30, minutes: 10 },
} as const;

export type LimitName = keyof typeof LIMITS;

const hashKey = (name: LimitName, key: string) =>
  createHash("sha256").update(`${name}:${key}`).digest("hex");

/** Registra uma tentativa. Devolve nulo quando a chave está bloqueada. */
export async function registerAttempt(name: LimitName, key: string): Promise<number | null> {
  const { max, minutes } = LIMITS[name];
  const { data, error } = await createAdminClient().rpc("register_access_attempt", {
    p_key_hash: hashKey(name, key),
    p_limit: max,
    p_window: `${minutes} minutes`,
  });
  if (error) throw new Error(`Falha ao registrar a tentativa: ${error.code}`);
  return data;
}

/** Libera uma tentativa que não deve contar, como uma entrada bem-sucedida. */
export async function forgetAttempt(id: number) {
  const { error } = await createAdminClient().from("access_attempts").delete().eq("id", id);
  if (error) throw new Error(`Falha ao liberar a tentativa: ${error.code}`);
}

export function toRateLimitFailure(name: LimitName): ActionFailure {
  const { minutes } = LIMITS[name];
  return {
    ok: false,
    code: "rate_limited",
    message: `Muitas tentativas. Aguarde ${minutes} minutos e tente de novo.`,
  };
}

/** Conta um envio do autor da sessão. Devolve a recusa se ele passou do limite, ou nulo. */
export async function limitSubmission(
  name: "foto" | "ocorrencia" | "comentario",
  author: Author,
): Promise<ActionFailure | null> {
  const attemptId = await registerAttempt(name, `${author.type}:${author.id}`);
  return attemptId === null ? toRateLimitFailure(name) : null;
}
