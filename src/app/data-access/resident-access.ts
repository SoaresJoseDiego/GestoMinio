import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

const MAX_FAILED_ATTEMPTS = 10;
const ATTEMPT_WINDOW = "15 minutes";

/** Registra uma tentativa de acesso. Devolve nulo quando o limite foi atingido. */
export async function registerAttempt(keyHash: string): Promise<number | null> {
  const { data, error } = await createAdminClient().rpc("register_access_attempt", {
    p_key_hash: keyHash,
    p_limit: MAX_FAILED_ATTEMPTS,
    p_window: ATTEMPT_WINDOW,
  });
  if (error) throw new Error(`Falha ao registrar a tentativa: ${error.code}`);
  return data;
}

/** Um acesso bem-sucedido não conta para o limite. */
export async function forgetAttempt(id: number) {
  const { error } = await createAdminClient().from("access_attempts").delete().eq("id", id);
  if (error) throw new Error(`Falha ao liberar a tentativa: ${error.code}`);
}

/** Id do morador ativo com este email, já normalizado. */
export async function findActiveResidentId(email: string): Promise<number | null> {
  const { data, error } = await createAdminClient()
    .from("residents")
    .select("id")
    .eq("email", email)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`Falha ao buscar o morador: ${error.code}`);
  return data?.id ?? null;
}
