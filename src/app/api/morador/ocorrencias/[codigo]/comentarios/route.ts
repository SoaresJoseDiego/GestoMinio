import { listResidentOccurrenceComments } from "@/app/ocorrencias/data-access/occurrences";
import { respondJson } from "@/lib/api-route";
import { parseOccurrenceNumber } from "@/lib/occurrences/occurrence-number";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/morador/ocorrencias/[codigo]/comentarios">,
) {
  const { codigo } = await params;
  return respondJson("comentarios-morador", () =>
    listResidentOccurrenceComments(parseOccurrenceNumber(codigo) ?? 0),
  );
}
