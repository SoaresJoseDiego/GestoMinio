import type { ReactNode } from "react";
import { CondominiumLogo } from "@/components/condominium-logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CONDOMINIUM, SYSTEM_NAME } from "@/lib/condominium";

type EntryShellProps = {
  title: string;
  description: string;
  /** Formulário de entrada. */
  children: ReactNode;
  /** Link para a entrada do outro público. */
  footer: ReactNode;
};

/** Estrutura comum às entradas de moradores e de funcionários. */
export function EntryShell({ title, description, children, footer }: EntryShellProps) {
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
            <h2>{title}</h2>
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
      {footer}
    </main>
  );
}
