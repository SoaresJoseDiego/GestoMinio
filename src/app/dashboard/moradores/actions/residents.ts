"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireStaff } from "@/lib/auth/staff";
import { residentIdSchema, residentSchema, type ResidentInput } from "@/lib/schemas/resident";
import { runAction, toValidationFailure } from "@/lib/server-action";
import { changeResidentActive, saveResident } from "../data-access/residents";

/** `reactivatableId` indica um cadastro inativo com o mesmo email. */
export type SaveResidentOutcome =
  | { status: "saved" }
  | { status: "inactive_exists"; reactivatableId: number };

const NOT_FOUND = {
  ok: false,
  code: "conflict",
  message: "Este morador não foi encontrado. Atualize a lista.",
} as const;

/** Cadastra um morador ou, com `id`, edita o existente. */
export async function saveResidentAction(
  input: ResidentInput,
  id?: number,
): Promise<ActionResult<SaveResidentOutcome>> {
  return runAction<SaveResidentOutcome>("salvar-morador", async () => {
    await requireStaff();
    const parsed = residentSchema.safeParse(input);
    if (!parsed.success) return toValidationFailure(parsed.error);
    const parsedId = residentIdSchema.optional().safeParse(id);
    if (!parsedId.success) return NOT_FOUND;

    const result = await saveResident(parsed.data, parsedId.data);
    if (result.status === "saved") return { ok: true, data: { status: "saved" } };
    if (result.status === "not_found") return NOT_FOUND;
    if (!result.isActive) {
      return { ok: true, data: { status: "inactive_exists", reactivatableId: result.residentId } };
    }
    return {
      ok: false,
      code: "validation",
      message: "Confira os campos destacados.",
      fieldErrors: { email: "Este email já é usado por um morador ativo." },
    };
  });
}

export async function setResidentActiveAction(
  id: number,
  isActive: boolean,
): Promise<ActionResult> {
  return runAction("situacao-morador", async () => {
    await requireStaff();
    const parsedId = residentIdSchema.safeParse(id);
    if (!parsedId.success || typeof isActive !== "boolean") return NOT_FOUND;
    const wasFound = await changeResidentActive(parsedId.data, isActive);
    return wasFound ? { ok: true, data: undefined } : NOT_FOUND;
  });
}
