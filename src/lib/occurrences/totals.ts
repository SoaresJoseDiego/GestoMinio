import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OccurrenceTotalsData } from "./types";

/** Totais de todas as ocorrências, com o mês no horário de Brasília. Confira a sessão antes. */
export async function queryOccurrenceTotals(): Promise<OccurrenceTotalsData> {
  const { data, error } = await createAdminClient().rpc("occurrence_totals").single();
  if (error) throw new Error(`Falha ao carregar os totais: ${error.code}`);
  return {
    total: data.total,
    inProgress: data.in_progress,
    resolvedThisMonth: data.resolved_this_month,
  };
}
