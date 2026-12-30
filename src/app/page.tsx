import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EntryShell } from "@/components/entry-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { getSafeNextPath } from "@/lib/auth/next-path";
import { getResident } from "@/lib/auth/resident";
import { ResidentAccessForm } from "./_components/resident-access-form";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <EntryShell
      title="Acesso do morador"
      description="Informe o email cadastrado na administração para ver e abrir ocorrências."
      footer={
        <Link
          href="/login"
          className="mx-auto flex min-h-11 items-center px-3 text-sm text-muted-foreground underline underline-offset-4 hover:text-primary"
        >
          Acesso de funcionários
        </Link>
      }
    >
      <Suspense fallback={<Skeleton className="h-32 w-full" />}>
        <ResidentEntry searchParams={searchParams} />
      </Suspense>
    </EntryShell>
  );
}

/** Quem já tem sessão de morador vai direto às ocorrências. */
async function ResidentEntry({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { next } = await searchParams;
  const nextPath = getSafeNextPath(next, "/ocorrencias");
  if (await getResident()) redirect(nextPath);
  return <ResidentAccessForm nextPath={nextPath} />;
}
