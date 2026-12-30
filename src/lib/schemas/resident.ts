import { z } from "zod";
import { emailSchema } from "./access";

const NAME_MAX_LENGTH = 120;
const UNIT_MAX_LENGTH = 20;
const EMAIL_MAX_LENGTH = 254;
const BRAZIL_PREFIX = /^55(?=\d{10,11}$)/;

/** O Postgres conta caracteres; o JavaScript, unidades UTF-16. */
const hasMaxLength = (max: number) => (value: string) => [...value].length <= max;

const unitSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Informe ${label}.`)
    .refine((value) => value === "" || /[\p{L}\p{N}]/u.test(value), "Use letras ou números.")
    .refine(hasMaxLength(UNIT_MAX_LENGTH), `Use até ${UNIT_MAX_LENGTH} caracteres.`);

export const residentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, " "))
    .pipe(
      z
        .string()
        .min(1, "Informe o nome completo.")
        .refine(
          (value) => value === "" || /\p{L}\S* \S*\p{L}/u.test(value),
          "Informe nome e sobrenome.",
        )
        .refine(hasMaxLength(NAME_MAX_LENGTH), `Use até ${NAME_MAX_LENGTH} caracteres.`),
    ),
  email: emailSchema.pipe(
    z.string().max(EMAIL_MAX_LENGTH, `Use até ${EMAIL_MAX_LENGTH} caracteres.`),
  ),
  tower: unitSchema("a torre"),
  apartment: unitSchema("o apartamento"),
  phone: z
    .string()
    .trim()
    .min(1, "Informe o telefone.")
    .transform((value) => value.replace(/\D/g, "").replace(BRAZIL_PREFIX, ""))
    .pipe(z.string().regex(/^[1-9]{2}\d{8,9}$/, "Informe o DDD e o número, com 10 ou 11 dígitos.")),
});

export type ResidentInput = z.input<typeof residentSchema>;
export type ResidentData = z.output<typeof residentSchema>;

export const residentIdSchema = z.number().int().positive();
