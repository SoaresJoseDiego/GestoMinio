"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useReturnFocus } from "@/hooks/use-return-focus";
import type { Resident } from "../types";

type DeactivateResidentDialogProps = {
  resident: Resident;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function DeactivateResidentDialog({
  resident,
  isPending,
  onConfirm,
  onClose,
}: DeactivateResidentDialogProps) {
  const handleCloseAutoFocus = useReturnFocus();

  return (
    <AlertDialog open onOpenChange={(isOpen) => !isOpen && !isPending && onClose()}>
      <AlertDialogContent onCloseAutoFocus={handleCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>Desativar {resident.fullName}?</AlertDialogTitle>
          <AlertDialogDescription>
            O acesso é bloqueado na hora, mesmo com o sistema aberto. As ocorrências e os
            comentários continuam visíveis, e o cadastro pode ser reativado depois.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Voltar</AlertDialogCancel>
          <Button variant="destructive" onClick={onConfirm} disabled={isPending}>
            {isPending && <Spinner data-icon="inline-start" />}
            Desativar
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
