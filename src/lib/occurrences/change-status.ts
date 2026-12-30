import "server-only";
import type { ActionResult } from "@/lib/action-result";
import { changeStatusSchema } from "@/lib/schemas/occurrence-status";
import { toValidationFailure } from "@/lib/server-action";
import { createAdminClient } from "@/lib/supabase/admin";
import { STATUS_LABELS, type OccurrenceStatus } from "./constants";
import type { StatusData } from "./types";

/** O banco recusa um status igual ao atual. */
const CHECK_VIOLATION = "23514";

/**
 * Muda o status só se ele ainda for o que a tela mostrava. A data e a versão são gravadas
 * pelo banco. Confira a sessão de funcionário antes de chamar (RN10).
 */
export async function changeStatus(input: unknown): Promise<ActionResult<StatusData>> {
  const parsed = changeStatusSchema.safeParse(input);
  if (!parsed.success) return toValidationFailure(parsed.error);
  const { occurrenceNumber, statusVersion, status } = parsed.data;

  const { data, error } = await createAdminClient()
    .from("occurrences")
    .update({ status })
    .eq("number", occurrenceNumber)
    .eq("status_version", statusVersion)
    .select("status_version, status_changed_at")
    .maybeSingle();
  if (error?.code === CHECK_VIOLATION) {
    return { ok: false, code: "validation", message: "Escolha um status diferente do atual." };
  }
  if (error) throw new Error(`Falha ao mudar o status: ${error.code}`);
  if (!data) return explainConflict(occurrenceNumber);
  return {
    ok: true,
    data: {
      status,
      statusVersion: data.status_version,
      statusChangedAt: data.status_changed_at,
    },
  };
}

async function explainConflict(number: number): Promise<ActionResult<StatusData>> {
  const { data, error } = await createAdminClient()
    .from("occurrences")
    .select("status")
    .eq("number", number)
    .maybeSingle();
  if (error) throw new Error(`Falha ao conferir o status: ${error.code}`);
  if (!data) {
    return { ok: false, code: "conflict", message: "Esta ocorrência não foi encontrada." };
  }
  const label = STATUS_LABELS[data.status as OccurrenceStatus];
  return {
    ok: false,
    code: "conflict",
    message: `O status mudou depois que esta tela foi aberta e agora é "${label}". Nada foi alterado; escolha de novo.`,
  };
}
