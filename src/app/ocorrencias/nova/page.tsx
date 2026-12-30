import type { Metadata } from "next";
import { Suspense } from "react";
import { OccurrenceForm } from "@/components/occurrences/occurrence-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireResidentPage } from "@/lib/auth/resident";
import { createOccurrenceAction, requestPhotoUploadAction } from "./actions/occurrence";

export const metadata: Metadata = { title: "Nova ocorrência" };

export default function NewResidentOccurrencePage() {
  return (
    <>
      <h1 className="text-headline-lg">Nova ocorrência</h1>
      <Suspense fallback={<Skeleton className="h-150 w-full" />}>
        <NewOccurrence />
      </Suspense>
    </>
  );
}

async function NewOccurrence() {
  await requireResidentPage("/ocorrencias/nova");
  return (
    <OccurrenceForm
      actions={{
        requestPhotoUpload: requestPhotoUploadAction,
        createOccurrence: createOccurrenceAction,
      }}
      listPath="/ocorrencias"
      visibilityNotice="Todos os moradores verão esta ocorrência com o seu nome. Depois de aberta, ela não pode ser editada."
    />
  );
}
