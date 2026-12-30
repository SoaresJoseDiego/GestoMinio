"use client";

import { useId, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/action-result";
import type { Viewer } from "@/lib/occurrences/query-keys";
import { commentSchema, type CommentInput, type CommentValues } from "@/lib/schemas/comment";
import { useCreateComment, type CreateCommentAction } from "./use-comments";

type CommentFormProps = {
  viewer: Viewer;
  number: number;
  createComment: CreateCommentAction;
};

/** Escrita de um comentário. O texto só é apagado depois de publicado. */
export function CommentForm({ viewer, number, createComment }: CommentFormProps) {
  // O Next mantém outros detalhes vivos na mesma página; cada um precisa do seu id.
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  // Um duplo clique chega antes de o botão ser desativado.
  const isSendingRef = useRef(false);
  const create = useCreateComment(viewer, number, createComment);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentInput, unknown, CommentValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { body: "" },
  });

  const handleSend = handleSubmit((values) => {
    if (isSendingRef.current) return;
    isSendingRef.current = true;
    create.mutate(values, {
      onSuccess: () => reset(),
      onSettled: () => {
        isSendingRef.current = false;
      },
    });
  });

  return (
    <form onSubmit={handleSend} noValidate>
      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.body)}>
          <FieldLabel htmlFor={fieldId}>Novo comentário</FieldLabel>
          <Textarea
            id={fieldId}
            rows={3}
            placeholder="Escreva para os moradores e a equipe"
            readOnly={create.isPending}
            aria-invalid={Boolean(errors.body)}
            aria-describedby={errors.body ? errorId : undefined}
            {...register("body")}
          />
          <FieldError id={errorId} errors={[errors.body]} />
        </Field>
        {create.isError && (
          <Alert variant="destructive">
            <AlertDescription>
              O comentário não foi publicado. {getErrorMessage(create.error)}
            </AlertDescription>
          </Alert>
        )}
        <Button type="submit" className="sm:self-end" disabled={create.isPending}>
          {create.isPending && <Spinner data-icon="inline-start" />}
          Comentar
        </Button>
      </FieldGroup>
    </form>
  );
}
