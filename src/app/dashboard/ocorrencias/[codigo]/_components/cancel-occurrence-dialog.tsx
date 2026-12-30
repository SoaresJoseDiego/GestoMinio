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
import { formatOccurrenceCode } from "@/lib/formatters";

type CancelOccurrenceDialogProps = {
  number: number;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/** Confirmação antes de marcar a ocorrência como Cancelada. */
export function CancelOccurrenceDialog({
  number,
  isPending,
  onConfirm,
  onClose,
}: CancelOccurrenceDialogProps) {
  const handleCloseAutoFocus = useReturnFocus();

  return (
    <AlertDialog open onOpenChange={(isOpen) => !isOpen && !isPending && onClose()}>
      <AlertDialogContent onCloseAutoFocus={handleCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancelar a ocorrência {formatOccurrenceCode(number)}?</AlertDialogTitle>
          <AlertDialogDescription>
            Use para casos indevidos ou duplicados. Ela continua visível a todos como Cancelada e
            pode ser reaberta depois.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Voltar</AlertDialogCancel>
          <Button variant="destructive" onClick={onConfirm} disabled={isPending}>
            {isPending && <Spinner data-icon="inline-start" />}
            Cancelar ocorrência
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
