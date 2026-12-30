import { getOccurrenceTotals } from "@/app/dashboard/ocorrencias/data-access/occurrences";
import { respondJson } from "@/lib/api-route";

export async function GET() {
  return respondJson("totais-equipe", getOccurrenceTotals);
}
