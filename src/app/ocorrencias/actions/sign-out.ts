"use server";

import type { ActionResult } from "@/lib/action-result";
import { endResidentSession } from "@/lib/auth/resident";
import { runAction } from "@/lib/server-action";

export async function signOutResident(): Promise<ActionResult> {
  return runAction("saida-morador", async () => {
    await endResidentSession();
    return { ok: true, data: undefined };
  });
}
