import type { NextRequest } from "next/server";
import { listResidents } from "@/app/dashboard/moradores/data-access/residents";
import { parseResidentFilters } from "@/app/dashboard/moradores/types";
import { respondJson } from "@/lib/api-route";

export async function GET(request: NextRequest) {
  return respondJson("listar-moradores", () =>
    listResidents(parseResidentFilters(request.nextUrl.searchParams)),
  );
}
