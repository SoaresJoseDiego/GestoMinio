import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { requireResidentPage } from "@/lib/auth/resident";

export const metadata: Metadata = { title: "Ocorrências" };

export default function ResidentOccurrencesPage() {
  return (
    <>
      <h1 className="text-headline-lg">Ocorrências</h1>
      <Suspense fallback={<Skeleton className="h-48 w-full" />}>
        <ResidentOccurrences />
      </Suspense>
    </>
  );
}

/** A lista entra na Spec 06; por ora, só confere a sessão. */
async function ResidentOccurrences() {
  await requireResidentPage("/ocorrencias");
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>Você entrou no sistema</EmptyTitle>
        <EmptyDescription>A lista de ocorrências ainda não está disponível.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link href="/ocorrencias/nova">Nova ocorrência</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
