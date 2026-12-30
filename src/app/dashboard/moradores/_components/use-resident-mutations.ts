"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { unwrapAction } from "@/lib/action-result";
import type { ResidentInput } from "@/lib/schemas/resident";
import { saveResidentAction, setResidentActiveAction } from "../actions/residents";
import { residentKeys } from "../types";

/** Gravações de moradores; cada sucesso confirma e atualiza a lista. */
export function useResidentMutations(staffId: string) {
  const queryClient = useQueryClient();
  const refreshList = () =>
    queryClient.invalidateQueries({ queryKey: residentKeys.all(staffId) });

  const save = useMutation({
    mutationFn: ({ values, id }: { values: ResidentInput; id?: number }) =>
      unwrapAction(saveResidentAction(values, id)),
    onSuccess: (outcome, { id }) => {
      if (outcome.status !== "saved") return;
      toast.success(id === undefined ? "Morador cadastrado." : "Dados do morador atualizados.");
      void refreshList();
    },
  });

  const setActive = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      unwrapAction(setResidentActiveAction(id, isActive)),
    onSuccess: (_data, { isActive }) => {
      toast.success(isActive ? "Morador reativado." : "Morador desativado.");
      void refreshList();
    },
  });

  return { save, setActive };
}
