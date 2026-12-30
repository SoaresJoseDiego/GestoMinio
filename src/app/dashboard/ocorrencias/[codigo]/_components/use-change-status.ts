"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/action-result";
import { occurrenceKeys, type Viewer } from "@/lib/occurrences/query-keys";
import type { StaffOccurrenceDetailData } from "@/lib/occurrences/types";
import type { ChangeStatusInput } from "@/lib/schemas/occurrence-status";
import { changeStatusAction } from "../actions/status";

/** Muda o status e atualiza o detalhe, as listas e os totais, também depois de um conflito. */
export function useChangeStatus(viewer: Viewer, number: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: Omit<ChangeStatusInput, "occurrenceNumber">) =>
      unwrapAction(changeStatusAction({ ...values, occurrenceNumber: number })),
    onSuccess: (status) => {
      queryClient.setQueryData<StaffOccurrenceDetailData | null>(
        occurrenceKeys.detail(viewer, number),
        (occurrence) => occurrence && { ...occurrence, ...status },
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries();
    },
  });
}
