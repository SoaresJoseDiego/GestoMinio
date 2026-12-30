"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage, unwrapAction } from "@/lib/action-result";
import { residentAccessSchema, type ResidentAccessInput } from "@/lib/schemas/access";
import { enterAsResident } from "../actions/enter-as-resident";

/** Entrada do morador, só com o email. `nextPath` já chega validado pelo servidor. */
export function ResidentAccessForm({ nextPath }: { nextPath: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isEntering, setIsEntering] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResidentAccessInput>({
    resolver: zodResolver(residentAccessSchema),
    defaultValues: { email: "" },
  });

  const handleAccess = handleSubmit(async (values) => {
    setMessage(null);
    setIsEntering(true);
    try {
      await unwrapAction(enterAsResident(values));
      // Navegação completa: descarta dados em cache de uma sessão anterior.
      window.location.assign(nextPath);
    } catch (error) {
      setMessage(getErrorMessage(error));
      setIsEntering(false);
    }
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
          <Alert variant="destructive">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" disabled={isEntering}>
          {isEntering && <Spinner data-icon="inline-start" />}
          Entrar
        </Button>
      </FieldGroup>
    </form>
  );
}
