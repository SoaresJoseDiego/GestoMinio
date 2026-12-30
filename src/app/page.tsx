import Link from "next/link";
import { EntryShell } from "@/components/entry-shell";
import { ResidentAccessForm } from "./_components/resident-access-form";

export default function HomePage() {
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
      <ResidentAccessForm />
    </EntryShell>
  );
}
