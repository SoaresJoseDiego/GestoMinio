"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireResident } from "@/lib/auth/resident";
import {
  createOccurrence,
  requestPhotoUpload,
  type CreatedOccurrence,
  type PhotoUpload,
} from "@/lib/occurrences/create-occurrence";
import type { CreateOccurrenceInput } from "@/lib/schemas/occurrence";
import { runAction } from "@/lib/server-action";

export async function requestPhotoUploadAction(): Promise<ActionResult<PhotoUpload>> {
  return runAction("enviar-foto-morador", async () => {
    const { id } = await requireResident();
    return requestPhotoUpload({ type: "resident", id });
  });
}

export async function createOccurrenceAction(
  input: CreateOccurrenceInput,
): Promise<ActionResult<CreatedOccurrence>> {
  return runAction("abrir-ocorrencia-morador", async () => {
    const { id } = await requireResident();
    return createOccurrence({ type: "resident", id }, input);
  });
}
