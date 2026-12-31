import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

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
