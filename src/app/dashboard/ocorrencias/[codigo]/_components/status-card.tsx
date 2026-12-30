"use client";

import { useEffect, useId, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { StatusBadge } from "@/components/occurrences/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { getErrorMessage } from "@/lib/action-result";
import {
  OCCURRENCE_STATUSES,
  STATUS_LABELS,
  type OccurrenceStatus,
} from "@/lib/occurrences/constants";
import type { Viewer } from "@/lib/occurrences/query-keys";
import {
  statusSchema,
  type StatusInput,
  type StatusValues,
} from "@/lib/schemas/occurrence-status";
import { CancelOccurrenceDialog } from "./cancel-occurrence-dialog";
import { useChangeStatus } from "./use-change-status";

type StatusCardProps = {
  viewer: Viewer;
  number: number;
  status: OccurrenceStatus;
  statusVersion: number;
};

/** Status atual e escolha do próximo. Só existe na área da equipe (RN10). */
export function StatusCard({ viewer, number, status, statusVersion }: StatusCardProps) {
  // O Next mantém outros detalhes vivos na mesma página; cada um precisa do seu id.
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  /** Versão mostrada quando o cancelamento foi pedido; nulo sem confirmação aberta. */
  const [cancelVersion, setCancelVersion] = useState<number | null>(null);
  // Um duplo clique chega antes de o botão ser desativado.
  const isSendingRef = useRef(false);
  const change = useChangeStatus(viewer, number);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StatusInput, unknown, StatusValues>({
    resolver: zodResolver(statusSchema),
    defaultValues: { status: "" },
  });
  useResetOnHide(() => setCancelVersion(null));

  // O status mudou, aqui ou por outra pessoa: a escolha anterior deixa de valer.
  useEffect(() => reset(), [statusVersion, reset]);

  const save = (nextStatus: OccurrenceStatus, version: number) => {
    if (isSendingRef.current) return;
    isSendingRef.current = true;
    change.mutate(
      { status: nextStatus, statusVersion: version },
      {
        onSuccess: () => toast.success(`Status alterado para ${STATUS_LABELS[nextStatus]}.`),
        onSettled: () => {
          isSendingRef.current = false;
          setCancelVersion(null);
          reset();
        },
      },
    );
  };

  const handleSave = handleSubmit((values) => {
    if (values.status === "cancelada") setCancelVersion(statusVersion);
    else save(values.status, statusVersion);
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Status da ocorrência</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="gap-4">
        <p className="flex items-center gap-2">
          <span className="text-muted-foreground">Atual:</span>
          <StatusBadge status={status} />
        </p>
        <form onSubmit={handleSave} noValidate>
          <FieldGroup className="gap-4">
            <Field data-invalid={Boolean(errors.status)}>
              <FieldLabel htmlFor={fieldId}>Novo status</FieldLabel>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={change.isPending}
                  >
                    <SelectTrigger
                      ref={field.ref}
                      id={fieldId}
                      className="w-full"
                      onBlur={field.onBlur}
                      aria-invalid={Boolean(errors.status)}
                      aria-describedby={errors.status ? errorId : undefined}
                    >
                      <SelectValue placeholder="Escolha o novo status" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectGroup>
                        {OCCURRENCE_STATUSES.filter((option) => option !== status).map((option) => (
                          <SelectItem key={option} value={option}>
                            {STATUS_LABELS[option]}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError id={errorId} errors={[errors.status]} />
            </Field>
            {change.isError && (
              <Alert variant="destructive">
                <AlertDescription>{getErrorMessage(change.error)}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" disabled={change.isPending}>
              {change.isPending && <Spinner data-icon="inline-start" />}
              Salvar status
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
      {cancelVersion !== null && (
        <CancelOccurrenceDialog
          number={number}
          isPending={change.isPending}
          onConfirm={() => save("cancelada", cancelVersion)}
          onClose={() => setCancelVersion(null)}
        />
      )}
    </Card>
  );
}
