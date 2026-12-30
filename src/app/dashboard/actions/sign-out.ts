"use server";

import type { ActionResult } from "@/lib/action-result";
import { runAction } from "@/lib/server-action";
import { createSessionClient } from "@/lib/supabase/server";

/** Encerra a sessão do funcionário só neste navegador. */
export async function signOutStaff(): Promise<ActionResult> {
  return runAction("saida-equipe", async () => {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) throw error;
    return { ok: true, data: undefined };
  });
}
