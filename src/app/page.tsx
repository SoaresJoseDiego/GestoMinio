import Link from "next/link";
import { CondominiumLogo } from "@/components/condominium-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CONDOMINIUM, SYSTEM_NAME } from "@/lib/condominium";
import { ResidentAccessForm } from "./_components/resident-access-form";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-10">
      <header className="flex flex-col items-center gap-3 text-center">
        <CondominiumLogo />
        <div className="flex flex-col gap-1">
          <h1 className="text-headline-lg text-primary">{SYSTEM_NAME}</h1>
          <p className="text-muted-foreground">{CONDOMINIUM.name}</p>
        </div>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Acesso do morador</h2>
          </CardTitle>
          <CardDescription>
            Informe o email cadastrado na administração para ver e abrir ocorrências.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResidentAccessForm />
        </CardContent>
      </Card>
      <Link
        href="/login"
        className="mx-auto flex min-h-11 items-center px-3 text-sm text-muted-foreground underline underline-offset-4 hover:text-primary"
      >
        Acesso de funcionários
      </Link>
    </main>
  );
}
