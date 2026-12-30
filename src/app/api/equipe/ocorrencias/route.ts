import type { NextRequest } from "next/server";
import { listStaffOccurrences } from "@/app/dashboard/ocorrencias/data-access/occurrences";
import { respondJson } from "@/lib/api-route";
import { parseOccurrenceFilters } from "@/lib/occurrences/filters";

export async function GET(request: NextRequest) {
  return respondJson("listar-ocorrencias-equipe", () =>
    listStaffOccurrences(parseOccurrenceFilters(request.nextUrl.searchParams)),
  );
}
