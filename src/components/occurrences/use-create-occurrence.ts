"use client";

import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ActionError, unwrapAction, type ActionResult } from "@/lib/action-result";
import { createUuid } from "@/lib/create-uuid";
import type { CreateOccurrenceInput, OccurrenceData } from "@/lib/schemas/occurrence";

const UPLOAD_TIMEOUT_IN_MS = 120_000;

/** Server Actions da área em que a pessoa está. */
export type OccurrenceFormActions = {
  requestPhotoUpload: () => Promise<ActionResult<{ photoId: string; uploadUrl: string }>>;
  createOccurrence: (input: CreateOccurrenceInput) => Promise<ActionResult<{ number: number }>>;
};

async function uploadPhoto(uploadUrl: string, photo: File) {
  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "content-type": photo.type },
    body: photo,
    signal: AbortSignal.timeout(UPLOAD_TIMEOUT_IN_MS),
  }).catch(() => null);
  if (response?.ok) return;
  throw new ActionError({
    ok: false,
    code: "unexpected",
    message: "A ocorrência não foi aberta.",
    fieldErrors: {
      photo: "Não foi possível enviar a foto. Tente de novo ou remova a foto e envie sem ela.",
    },
  });
}

/** Envia a foto, se houver, e cria a ocorrência. Tentar de novo não duplica nada. */
export function useCreateOccurrence(actions: OccurrenceFormActions) {
  const queryClient = useQueryClient();
  const submissionIdRef = useRef<string | null>(null);
  const uploadedRef = useRef<{ photo: File; photoId: string } | null>(null);

  return useMutation({
    mutationFn: async ({ values, photo }: { values: OccurrenceData; photo: File | null }) => {
      submissionIdRef.current ??= createUuid();
      if (photo && uploadedRef.current?.photo !== photo) {
        const { photoId, uploadUrl } = await unwrapAction(actions.requestPhotoUpload());
        await uploadPhoto(uploadUrl, photo);
        uploadedRef.current = { photo, photoId };
      }
      return unwrapAction(
        actions.createOccurrence({
          ...values,
          submissionId: submissionIdRef.current,
          photoId: photo && uploadedRef.current ? uploadedRef.current.photoId : null,
        }),
      );
    },
    onSuccess: () => {
      submissionIdRef.current = null;
      uploadedRef.current = null;
      void queryClient.invalidateQueries();
    },
  });
}
