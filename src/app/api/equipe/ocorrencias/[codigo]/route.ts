import { getStaffOccurrence } from "@/app/dashboard/ocorrencias/data-access/occurrences";
import { respondJson } from "@/lib/api-route";
import { parseOccurrenceNumber } from "@/lib/occurrences/occurrence-number";

export async function GET(_request: Request, { params }: RouteContext<"/api/equipe/ocorrencias/[codigo]">) {
  const { codigo } = await params;
  // Zero não é um código possível: confere a sessão e responde "não encontrado".
  return respondJson("detalhe-equipe", () => getStaffOccurrence(parseOccurrenceNumber(codigo) ?? 0));
}
