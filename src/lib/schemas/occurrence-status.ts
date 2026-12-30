import { z } from "zod";
import { OCCURRENCE_STATUSES } from "@/lib/occurrences/constants";

export const statusSchema = z.object({
  status: z.string().pipe(z.enum(OCCURRENCE_STATUSES, { error: "Escolha o novo status." })),
});

export type StatusInput = z.input<typeof statusSchema>;
export type StatusValues = z.output<typeof statusSchema>;

/** Dados aceitos pela action de mudança de status. */
export const changeStatusSchema = statusSchema.extend({
  occurrenceNumber: z.int().positive(),
  /** Versão que a tela mostrava; se já mudou, a alteração não é aplicada. */
  statusVersion: z.int().nonnegative(),
});

export type ChangeStatusInput = z.input<typeof changeStatusSchema>;
