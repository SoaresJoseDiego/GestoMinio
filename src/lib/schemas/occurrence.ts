import { z } from "zod";
import { OCCURRENCE_CATEGORIES } from "@/lib/occurrences/constants";

/**
 * Texto sem espaços nas pontas e com limites contados em caracteres, como no Postgres.
 * O caractere nulo é removido porque o banco não o aceita.
 */
export const textSchema = (min: number, max: number, message: string) =>
  z
    .string()
    .transform((value) => value.replaceAll("\u0000", "").trim())
    .refine((value) => {
      const length = [...value].length;
      return length >= min && length <= max;
    }, message);

export const occurrenceSchema = z.object({
  title: textSchema(5, 100, "Informe um título de 5 a 100 caracteres."),
  description: textSchema(10, 2000, "Descreva o problema em 10 a 2.000 caracteres."),
  category: z.string().pipe(z.enum(OCCURRENCE_CATEGORIES, { error: "Escolha uma categoria." })),
  location: textSchema(3, 120, "Informe o local em 3 a 120 caracteres."),
});

export type OccurrenceInput = z.input<typeof occurrenceSchema>;
export type OccurrenceData = z.output<typeof occurrenceSchema>;

/** Dados aceitos pela action. O autor nunca vem daqui (RN11). */
export const createOccurrenceSchema = occurrenceSchema.extend({
  /** Identifica o envio, para que repetir não crie outra ocorrência. */
  submissionId: z.uuid(),
  /** Foto já enviada à área de pendentes do próprio autor. */
  photoId: z.uuid().nullable(),
});

export type CreateOccurrenceInput = z.input<typeof createOccurrenceSchema>;
