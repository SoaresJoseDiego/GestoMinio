import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EntryShell } from "@/components/entry-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { getSafeNextPath } from "@/lib/auth/next-path";
import { getStaff } from "@/lib/auth/staff";
import { StaffLoginForm } from "./_components/staff-login-form";

export const metadata: Metadata = { title: "Acesso de funcionários" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <EntryShell
      title="Acesso de funcionários"
      description="Entre com o email e a senha da sua conta."
      footer={
        <Link
          href="/"
          className="mx-auto flex min-h-11 items-center px-3 text-sm text-muted-foreground underline underline-offset-4 hover:text-primary"
        >
          Acesso do morador
        </Link>
      }
    >
      <Suspense fallback={<Skeleton className="h-52 w-full" />}>
        <LoginEntry searchParams={searchParams} />
      </Suspense>
    </EntryShell>
  );
}

/** Quem já tem sessão vai direto ao dashboard. */
async function LoginEntry({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { next } = await searchParams;
  const nextPath = getSafeNextPath(next, "/dashboard");
  if (await getStaff()) redirect(nextPath);
  return <StaffLoginForm nextPath={nextPath} />;
}
