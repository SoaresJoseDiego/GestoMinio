"use server";

import { isAuthApiError } from "@supabase/supabase-js";
import type { ActionResult } from "@/lib/action-result";
import { staffLoginSchema, type StaffLoginInput } from "@/lib/schemas/access";
import { runAction, toValidationFailure } from "@/lib/server-action";
import { createSessionClient } from "@/lib/supabase/server";

/** Entrada do funcionário. A mensagem não diz se o erro está no email ou na senha. */
export async function signIn(input: StaffLoginInput): Promise<ActionResult> {
  return runAction("login", async () => {
    const parsed = staffLoginSchema.safeParse(input);
    if (!parsed.success) return toValidationFailure(parsed.error);

    const supabase = await createSessionClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (!error) return { ok: true, data: undefined };

    if (isAuthApiError(error) && error.status === 429) {
      return {
        ok: false,
        code: "rate_limited",
        message: "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
      };
    }
    if (isAuthApiError(error) && error.status >= 400 && error.status < 500) {
      return { ok: false, code: "validation", message: "Email ou senha inválidos." };
    }
    throw error;
  });
}
