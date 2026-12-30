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
import { staffLoginSchema, type StaffLoginInput } from "@/lib/schemas/access";
import { signIn } from "../actions/sign-in";

/** Login de funcionários. `nextPath` já chega validado pelo servidor. */
export function StaffLoginForm({ nextPath }: { nextPath: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [isEntering, setIsEntering] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StaffLoginInput>({
    resolver: zodResolver(staffLoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleLogin = handleSubmit(async (values) => {
    setMessage(null);
    setIsEntering(true);
    try {
      await unwrapAction(signIn(values));
      // Navegação completa: descarta dados em cache de uma sessão anterior.
      window.location.assign(nextPath);
    } catch (error) {
      setMessage(getErrorMessage(error));
      setIsEntering(false);
    }
  });

  return (
    <form onSubmit={handleLogin} noValidate>
      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="staff-email">Email</FieldLabel>
          <Input
            id="staff-email"
            type="email"
            autoComplete="username"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "staff-email-error" : undefined}
            {...register("email")}
          />
          <FieldError id="staff-email-error" errors={[errors.email]} />
        </Field>
        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="staff-password">Senha</FieldLabel>
          <Input
            id="staff-password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "staff-password-error" : undefined}
            {...register("password")}
          />
          <FieldError id="staff-password-error" errors={[errors.password]} />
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
