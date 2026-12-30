"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireStaff } from "@/lib/auth/staff";
import { changeStatus } from "@/lib/occurrences/change-status";
import type { StatusData } from "@/lib/occurrences/types";
import type { ChangeStatusInput } from "@/lib/schemas/occurrence-status";
import { runAction } from "@/lib/server-action";

/** Só funcionários mudam o status (RN10). */
export async function changeStatusAction(
  input: ChangeStatusInput,
): Promise<ActionResult<StatusData>> {
  return runAction("mudar-status", async () => {
    await requireStaff();
    return changeStatus(input);
  });
}
