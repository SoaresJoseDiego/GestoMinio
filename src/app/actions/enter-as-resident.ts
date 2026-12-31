"use server";

import { headers } from "next/headers";
import type { ActionResult } from "@/lib/action-result";
import { startResidentSession } from "@/lib/auth/resident";
import { getClientAddress } from "@/lib/client-address";
import { getServerEnv } from "@/lib/env";
import { forgetAttempt, registerAttempt, toRateLimitFailure } from "@/lib/rate-limit";
import { residentAccessSchema, type ResidentAccessInput } from "@/lib/schemas/access";
import { runAction, toValidationFailure } from "@/lib/server-action";
import { findActiveResidentId } from "../data-access/resident-access";

/** Acesso só com o email. A resposta é a mesma para email inexistente e morador inativo. */
export async function enterAsResident(input: ResidentAccessInput): Promise<ActionResult> {
  return runAction("acesso-morador", async () => {
    const parsed = residentAccessSchema.safeParse(input);
    if (!parsed.success) return toValidationFailure(parsed.error);

    const address = getClientAddress(await headers(), getServerEnv().CLIENT_IP_HEADER);
    const attemptId = await registerAttempt("entrada-morador", address);
    if (attemptId === null) return toRateLimitFailure("entrada-morador");

    const residentId = await findActiveResidentId(parsed.data.email);
    if (residentId === null) {
      return {
        ok: false,
        code: "validation",
        message:
          "Não foi possível entrar com este email. Procure a administração do condomínio.",
      };
    }
    await forgetAttempt(attemptId);
    await startResidentSession(residentId);
    return { ok: true, data: undefined };
  });
}
