import type { Metadata } from "next";
import { Suspense } from "react";
import { requireStaffPage } from "@/lib/auth/staff";
import { PageHeading } from "../_components/page-heading";

export const metadata: Metadata = { title: "Ocorrências" };

export default function StaffOccurrencesPage() {
  return (
    <>
      <PageHeading
        title="Gestão de Ocorrências"
        description="Acompanhe e gerencie as solicitações do condomínio."
      />
      <Suspense>
        <StaffOccurrences />
      </Suspense>
    </>
  );
}

/** A lista entra na Spec 06; por ora, só confere a sessão. */
async function StaffOccurrences() {
  await requireStaffPage("/dashboard/ocorrencias");
  return null;
}
