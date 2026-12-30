import { listStaffOccurrenceComments } from "@/app/dashboard/ocorrencias/data-access/occurrences";
import { respondJson } from "@/lib/api-route";
import { parseOccurrenceNumber } from "@/lib/occurrences/occurrence-number";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/equipe/ocorrencias/[codigo]/comentarios">,
) {
  const { codigo } = await params;
  return respondJson("comentarios-equipe", () =>
    listStaffOccurrenceComments(parseOccurrenceNumber(codigo) ?? 0),
  );
}
