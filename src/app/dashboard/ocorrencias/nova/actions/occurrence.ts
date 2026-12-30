"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireStaff } from "@/lib/auth/staff";
import {
  createOccurrence,
  requestPhotoUpload,
  type CreatedOccurrence,
  type PhotoUpload,
} from "@/lib/occurrences/create-occurrence";
import type { CreateOccurrenceInput } from "@/lib/schemas/occurrence";
import { runAction } from "@/lib/server-action";

export async function requestPhotoUploadAction(): Promise<ActionResult<PhotoUpload>> {
  return runAction("enviar-foto-equipe", async () => {
    const { id } = await requireStaff();
    return requestPhotoUpload({ type: "staff", id });
  });
}

export async function createOccurrenceAction(
  input: CreateOccurrenceInput,
): Promise<ActionResult<CreatedOccurrence>> {
  return runAction("abrir-ocorrencia-equipe", async () => {
    const { id } = await requireStaff();
    return createOccurrence({ type: "staff", id }, input);
  });
}
