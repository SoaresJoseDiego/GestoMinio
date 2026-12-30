import { getResidentOccurrence } from "@/app/ocorrencias/data-access/occurrences";
import { respondJson } from "@/lib/api-route";
import { parseOccurrenceNumber } from "@/lib/occurrences/occurrence-number";

export async function GET(_request: Request, { params }: RouteContext<"/api/morador/ocorrencias/[codigo]">) {
  const { codigo } = await params;
  // Zero não é um código possível: confere a sessão e responde "não encontrado".
  return respondJson("detalhe-morador", () => getResidentOccurrence(parseOccurrenceNumber(codigo) ?? 0));
}
