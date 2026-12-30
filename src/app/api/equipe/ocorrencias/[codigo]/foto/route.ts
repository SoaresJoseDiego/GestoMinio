import { getStaffOccurrencePhoto } from "@/app/dashboard/ocorrencias/data-access/occurrences";
import { respondPhoto } from "@/lib/api-route";
import { parseOccurrenceNumber } from "@/lib/occurrences/occurrence-number";

export async function GET(_request: Request, { params }: RouteContext<"/api/equipe/ocorrencias/[codigo]/foto">) {
  const { codigo } = await params;
  // Zero não é um código possível: confere a sessão e responde "não encontrado".
  return respondPhoto("foto-equipe", () => getStaffOccurrencePhoto(parseOccurrenceNumber(codigo) ?? 0));
}
