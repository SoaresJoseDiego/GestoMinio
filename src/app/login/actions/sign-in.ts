"use server";

import { headers } from "next/headers";
import { isAuthApiError } from "@supabase/supabase-js";
import type { ActionResult } from "@/lib/action-result";
import { getClientAddress } from "@/lib/client-address";
import { getServerEnv } from "@/lib/env";
import { forgetAttempt, registerAttempt, toRateLimitFailure } from "@/lib/rate-limit";
import { staffLoginSchema, type StaffLoginInput } from "@/lib/schemas/access";
import { runAction, toValidationFailure } from "@/lib/server-action";
import { createSessionClient } from "@/lib/supabase/server";

/** Entrada do funcionário. A mensagem não diz se o erro está no email ou na senha. */
export async function signIn(input: StaffLoginInput): Promise<ActionResult> {
  return runAction("login", async () => {
    const parsed = staffLoginSchema.safeParse(input);
    if (!parsed.success) return toValidationFailure(parsed.error);

    const address = getClientAddress(await headers(), getServerEnv().CLIENT_IP_HEADER);
    const attemptId = await registerAttempt("entrada-equipe", address);
    if (attemptId === null) return toRateLimitFailure("entrada-equipe");

    const supabase = await createSessionClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    const isLimitedBySupabase = isAuthApiError(error) && error.status === 429;
    const isRefused =
      isAuthApiError(error) && error.status >= 400 && error.status < 500 && !isLimitedBySupabase;
    // Só credencial recusada conta para o limite.
    if (!isRefused) await forgetAttempt(attemptId);
    if (!error) return { ok: true, data: undefined };

    if (isLimitedBySupabase) {
      return {
        ok: false,
        code: "rate_limited",
        message: "Muitas tentativas. Aguarde alguns minutos e tente de novo.",
      };
    }
    if (isRefused) {
      return { ok: false, code: "validation", message: "Email ou senha inválidos." };
    }
    throw error;
  });
}
