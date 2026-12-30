import type { NextRequest } from "next/server";
import { listResidentOccurrences } from "@/app/ocorrencias/data-access/occurrences";
import { respondJson } from "@/lib/api-route";
import { parseOccurrenceFilters } from "@/lib/occurrences/filters";

export async function GET(request: NextRequest) {
  return respondJson("listar-ocorrencias-morador", () =>
    listResidentOccurrences(parseOccurrenceFilters(request.nextUrl.searchParams)),
  );
}
