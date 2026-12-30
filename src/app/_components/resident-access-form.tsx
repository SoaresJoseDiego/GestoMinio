"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { residentAccessSchema, type ResidentAccessInput } from "@/lib/schemas/access";

/** Entrada do morador. O acesso em si é ligado na Spec 04. */
export function ResidentAccessForm() {
  const [message, setMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResidentAccessInput>({
    resolver: zodResolver(residentAccessSchema),
    defaultValues: { email: "" },
  });

  const handleAccess = handleSubmit(() => {
    setMessage("O acesso dos moradores ainda não está disponível.");
  });

  return (
    <form onSubmit={handleAccess} noValidate>
      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
          <FieldError id="email-error" errors={[errors.email]} />
        </Field>
        {message && (
          <Alert>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        <Button type="submit">Entrar</Button>
      </FieldGroup>
    </form>
  );
}
