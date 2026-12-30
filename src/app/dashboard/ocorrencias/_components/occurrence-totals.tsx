"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleCheckIcon, ClipboardClockIcon, ClipboardListIcon } from "lucide-react";
import { fetchJson } from "@/lib/api-client";
import { occurrenceKeys } from "@/lib/occurrences/query-keys";
import type { OccurrenceTotalsData } from "@/lib/occurrences/types";
import { TotalCard } from "./total-card";

/** Três totais do condomínio. Têm leitura própria: uma falha aqui não afeta a lista. */
export function OccurrenceTotals({ staffId }: { staffId: string }) {
  const { data, isError } = useQuery({
    queryKey: occurrenceKeys.totals({ area: "equipe", id: staffId }),
    queryFn: ({ signal }) => fetchJson<OccurrenceTotalsData>("/api/equipe/totais", signal),
  });
  // Depois de uma falha, o número antigo também pode estar errado.
  const totals = isError ? undefined : data;

  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <TotalCard
        label="Total de ocorrências"
        value={totals?.total}
        isUnavailable={isError}
        icon={ClipboardListIcon}
        tone="all"
      />
      <TotalCard
        label="Abertas / Em andamento"
        value={totals?.inProgress}
        isUnavailable={isError}
        icon={ClipboardClockIcon}
        tone="inProgress"
      />
      <TotalCard
        label="Resolvidas (mês)"
        value={totals?.resolvedThisMonth}
        isUnavailable={isError}
        icon={CircleCheckIcon}
        tone="resolved"
      />
    </div>
  );
}
