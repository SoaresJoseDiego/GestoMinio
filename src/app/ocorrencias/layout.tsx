import { Suspense } from "react";
import { AreaProvider } from "@/components/area-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { getResident } from "@/lib/auth/resident";
import { SYSTEM_NAME } from "@/lib/condominium";
import { ResidentSignOutButton } from "./_components/resident-sign-out-button";

/** Estrutura da área do morador. A sessão é conferida por cada página, leitura e ação. */
export default function ResidentLayout({ children }: LayoutProps<"/ocorrencias">) {
  return (
    <AreaProvider entryPath="/">
      <header className="sticky top-0 z-10 border-b bg-card">
        <div className="mx-auto flex min-h-16 w-full max-w-2xl items-center gap-3 px-4">
          <div className="min-w-0 flex-1">
            <p className="font-heading font-semibold text-primary">{SYSTEM_NAME}</p>
            <Suspense fallback={<Skeleton className="h-5 w-32" />}>
              <ResidentIdentity />
            </Suspense>
          </div>
          <ResidentSignOutButton />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-6">
        {children}
      </main>
    </AreaProvider>
  );
}

async function ResidentIdentity() {
  const resident = await getResident();
  return resident && <p className="truncate text-sm text-muted-foreground">{resident.name}</p>;
}
