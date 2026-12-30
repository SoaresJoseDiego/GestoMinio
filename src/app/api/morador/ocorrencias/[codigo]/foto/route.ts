import { getResidentOccurrencePhoto } from "@/app/ocorrencias/data-access/occurrences";
import { respondPhoto } from "@/lib/api-route";
import { parseOccurrenceNumber } from "@/lib/occurrences/occurrence-number";

export async function GET(_request: Request, { params }: RouteContext<"/api/morador/ocorrencias/[codigo]/foto">) {
  const { codigo } = await params;
  // Zero não é um código possível: confere a sessão e responde "não encontrado".
  return respondPhoto("foto-morador", () => getResidentOccurrencePhoto(parseOccurrenceNumber(codigo) ?? 0));
}
