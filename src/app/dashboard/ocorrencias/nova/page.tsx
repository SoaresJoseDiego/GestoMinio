import type { Metadata } from "next";
import { Suspense } from "react";
import { OccurrenceForm } from "@/components/occurrences/occurrence-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStaffPage } from "@/lib/auth/staff";
import { PageHeading } from "../../_components/page-heading";
import { createOccurrenceAction, requestPhotoUploadAction } from "./actions/occurrence";

export const metadata: Metadata = { title: "Nova Ocorrência" };

export default function NewStaffOccurrencePage() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <PageHeading
        title="Nova Ocorrência"
        description="Registre um problema em nome da equipe do condomínio."
      />
      <Suspense fallback={<Skeleton className="h-150 w-full" />}>
        <NewOccurrence />
      </Suspense>
    </div>
  );
}

async function NewOccurrence() {
  await requireStaffPage("/dashboard/ocorrencias/nova");
  return (
    <OccurrenceForm
      actions={{
        requestPhotoUpload: requestPhotoUploadAction,
        createOccurrence: createOccurrenceAction,
      }}
      listPath="/dashboard/ocorrencias"
      visibilityNotice='Todos os moradores verão esta ocorrência, com autoria "Equipe do condomínio". Depois de aberta, ela não pode ser editada.'
    />
  );
}
