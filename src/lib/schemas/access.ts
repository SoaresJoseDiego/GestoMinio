import { z } from "zod";

/** Email sem espaços nas pontas e em minúsculas (RN06). */
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Informe o email.")
  .pipe(z.email("Informe um email válido."));

export const residentAccessSchema = z.object({ email: emailSchema });

export type ResidentAccessInput = z.input<typeof residentAccessSchema>;

export const staffLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Informe a senha."),
});

export type StaffLoginInput = z.input<typeof staffLoginSchema>;
