"use client";

import { useRef, type RefObject } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { getErrorMessage, isSessionOverError } from "@/lib/action-result";
import type { Viewer } from "@/lib/occurrences/query-keys";
import { useDeleteComment, type DeleteCommentAction } from "./use-comments";

type DeleteCommentDialogProps = {
  viewer: Viewer;
  number: number;
  commentId: number;
  deleteComment: DeleteCommentAction;
  /** Recebe o foco quando o botão que abriu o diálogo deixa de existir. */
  fallbackFocusRef: RefObject<HTMLElement | null>;
  onClose: () => void;
};

/** Confirmação antes de excluir. Em caso de falha, continua aberta e mostra o motivo. */
export function DeleteCommentDialog({
  viewer,
  number,
  commentId,
  deleteComment,
  fallbackFocusRef,
  onClose,
}: DeleteCommentDialogProps) {
  const returnFocus = useReturnFocus(fallbackFocusRef);
  // Um duplo clique chega antes de o botão ser desativado.
  const isSendingRef = useRef(false);
  const isDeletedRef = useRef(false);
  const remove = useDeleteComment(viewer, number, deleteComment);

  const handleConfirm = () => {
    if (isSendingRef.current) return;
    isSendingRef.current = true;
    remove.mutate(commentId, {
      onSuccess: () => {
        isDeletedRef.current = true;
        toast.success("Comentário excluído.");
        onClose();
      },
      // O aviso de sessão encerrada é mostrado pelo AreaProvider.
      onError: (error) => {
        if (isSessionOverError(error)) onClose();
      },
      onSettled: () => {
        isSendingRef.current = false;
      },
    });
  };

  const handleCloseAutoFocus = (event: Event) => {
    if (!isDeletedRef.current) return returnFocus(event);
    // O botão que abriu o diálogo some junto com o comentário.
    event.preventDefault();
    fallbackFocusRef.current?.focus();
  };

  return (
    <AlertDialog open onOpenChange={(isOpen) => !isOpen && !remove.isPending && onClose()}>
      <AlertDialogContent onCloseAutoFocus={handleCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir este comentário?</AlertDialogTitle>
          <AlertDialogDescription>
            Ele deixará de aparecer para os moradores e a equipe. Você não poderá recuperá-lo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {remove.isError && (
          <Alert variant="destructive">
            <AlertDescription>
              O comentário não foi excluído. {getErrorMessage(remove.error)}
            </AlertDescription>
          </Alert>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>Voltar</AlertDialogCancel>
          <Button variant="destructive" onClick={handleConfirm} disabled={remove.isPending}>
            {remove.isPending && <Spinner data-icon="inline-start" />}
            Excluir
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
