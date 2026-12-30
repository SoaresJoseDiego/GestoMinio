import type { Metadata } from "next";
import { HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { requireStaffPage } from "@/lib/auth/staff";
import { prefetch } from "@/lib/query-server";
import { toUrlSearchParams } from "@/lib/search-params";
import { PageHeading } from "../_components/page-heading";
import { CopyAccessLinkButton } from "./_components/copy-access-link-button";
import { ResidentsManager } from "./_components/residents-manager";
import { ResidentsSkeleton } from "./_components/residents-skeleton";
import { listResidents } from "./data-access/residents";
import { parseResidentFilters, residentKeys } from "./types";

export const metadata: Metadata = { title: "Cadastro de Moradores" };

export default function ResidentsPage({ searchParams }: PageProps<"/dashboard/moradores">) {
  return (
    <>
      <PageHeading
        title="Cadastro de Moradores"
        description="Só moradores ativos entram no sistema, com o email cadastrado aqui."
        actions={<CopyAccessLinkButton />}
      />
      <Suspense fallback={<ResidentsSkeleton />}>
        <Residents searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Residents({
  searchParams,
}: Pick<PageProps<"/dashboard/moradores">, "searchParams">) {
  const params = toUrlSearchParams(await searchParams);
  const staff = await requireStaffPage(`/dashboard/moradores?${params}`);
  const filters = parseResidentFilters(params);
  const state = await prefetch([
    { queryKey: residentKeys.list(staff.id, filters), queryFn: () => listResidents(filters) },
  ]);

  return (
    <HydrationBoundary state={state}>
      <ResidentsManager staffId={staff.id} />
    </HydrationBoundary>
  );
}
