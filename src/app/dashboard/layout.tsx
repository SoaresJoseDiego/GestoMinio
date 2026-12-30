import { Suspense } from "react";
import { AreaProvider } from "@/components/area-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { getStaff } from "@/lib/auth/staff";
import { SYSTEM_NAME } from "@/lib/condominium";
import { DashboardMenu } from "./_components/dashboard-menu";
import { MobileMenu } from "./_components/mobile-menu";

/** Estrutura do dashboard. A sessão é conferida por cada página, leitura e ação. */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <AreaProvider entryPath="/login">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-card px-4 md:px-6">
        <Suspense>
          <MobileMenu />
        </Suspense>
        <p className="text-headline-md shrink-0 whitespace-nowrap text-primary">{SYSTEM_NAME}</p>
        <div className="ml-auto min-w-0">
          <Suspense fallback={<Skeleton className="h-5 w-40" />}>
            <StaffIdentity />
          </Suspense>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 border-r bg-sidebar md:block">
          <Suspense>
            <DashboardMenu />
          </Suspense>
        </aside>
        <main className="flex min-w-0 max-w-[1440px] flex-1 flex-col gap-6 p-4 md:p-10">
          {children}
        </main>
      </div>
    </AreaProvider>
  );
}

async function StaffIdentity() {
  const staff = await getStaff();
  return staff && <p className="truncate text-sm text-muted-foreground">{staff.email}</p>;
}
