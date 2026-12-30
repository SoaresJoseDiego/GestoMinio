"use client";

import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useReturnFocus } from "@/hooks/use-return-focus";
import { ActionError, getErrorMessage } from "@/lib/action-result";
import { formatPhone } from "@/lib/formatters";
import { residentSchema, type ResidentInput } from "@/lib/schemas/resident";
import type { Resident } from "../types";
import type { useResidentMutations } from "./use-resident-mutations";

const FIELDS: {
  name: keyof ResidentInput;
  label: string;
  type?: string;
  inputMode?: "tel";
  className?: string;
}[] = [
  { name: "fullName", label: "Nome completo", className: "sm:col-span-2" },
  { name: "email", label: "Email", type: "email", className: "sm:col-span-2" },
  { name: "tower", label: "Torre" },
  { name: "apartment", label: "Apartamento" },
  { name: "phone", label: "Telefone com DDD", type: "tel", inputMode: "tel", className: "sm:col-span-2" },
];

type ResidentFormDialogProps = {
  /** Morador em edição, ou nulo em um cadastro novo. */
  resident: Resident | null;
  mutations: ReturnType<typeof useResidentMutations>;
  onClose: () => void;
};

/** Cadastro e edição. Em falha, continua aberto com os dados digitados. */
export function ResidentFormDialog({ resident, mutations, onClose }: ResidentFormDialogProps) {
  const handleCloseAutoFocus = useReturnFocus();
  const [message, setMessage] = useState<string | null>(null);
  const [reactivatableId, setReactivatableId] = useState<number | null>(null);
  const { save, setActive } = mutations;
  // Um duplo clique chega antes de o botão ser desativado.
  const isSavingRef = useRef(false);
  const isPending = save.isPending || setActive.isPending;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResidentInput>({
    resolver: zodResolver(residentSchema),
    defaultValues: {
      fullName: resident?.fullName ?? "",
      email: resident?.email ?? "",
      tower: resident?.tower ?? "",
      apartment: resident?.apartment ?? "",
      phone: resident ? formatPhone(resident.phone) : "",
    },
  });

  const handleSave = handleSubmit((values) => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;
    setMessage(null);
    setReactivatableId(null);
    save.mutate(
      { values, id: resident?.id },
      {
        onSuccess: (outcome) => {
          if (outcome.status === "saved") return onClose();
          isSavingRef.current = false;
          setReactivatableId(outcome.reactivatableId);
          setError(
            "email",
            { message: "Este email é de um morador inativo, que pode ser reativado." },
            { shouldFocus: true },
          );
        },
        onError: (error) => {
          isSavingRef.current = false;
          const fieldErrors = error instanceof ActionError ? error.failure.fieldErrors : undefined;
          if (!fieldErrors) return setMessage(getErrorMessage(error));
          for (const { name } of FIELDS) {
            if (fieldErrors[name]) setError(name, { message: fieldErrors[name] }, { shouldFocus: true });
          }
        },
      },
    );
  });

  const handleReactivate = () => {
    if (reactivatableId === null) return;
    setActive.mutate(
      { id: reactivatableId, isActive: true },
      { onSuccess: onClose, onError: (error) => setMessage(getErrorMessage(error)) },
    );
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && !isPending && onClose()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        onCloseAutoFocus={handleCloseAutoFocus}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{resident ? "Editar morador" : "Cadastrar morador"}</DialogTitle>
          <DialogDescription>
            {resident
              ? "Se o email mudar, o morador precisa entrar de novo com o novo."
              : "O morador entra no sistema com o email informado aqui."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSave} noValidate className="flex flex-col gap-6">
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(({ name, label, type = "text", inputMode, className }) => {
              const error = errors[name];
              const id = `resident-${name}`;
              return (
                <Field key={name} data-invalid={Boolean(error)} className={className}>
                  <FieldLabel htmlFor={id}>{label}</FieldLabel>
                  <Input
                    id={id}
                    type={type}
                    inputMode={inputMode}
                    autoComplete="off"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : undefined}
                    {...register(name)}
                  />
                  <FieldError id={`${id}-error`} errors={[error]} />
                  {name === "email" && reactivatableId !== null && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReactivate}
                      disabled={isPending}
                    >
                      Reativar cadastro existente
                    </Button>
                  )}
                </Field>
              );
            })}
          </FieldGroup>
          {message && (
            <Alert variant="destructive">
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Voltar
            </Button>
            <Button type="submit" disabled={isPending}>
              {save.isPending && <Spinner data-icon="inline-start" />}
              Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
