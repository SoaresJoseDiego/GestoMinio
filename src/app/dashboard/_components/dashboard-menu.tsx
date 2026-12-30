"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOutIcon, PlusIcon, TriangleAlertIcon, UsersIcon, type LucideIcon } from "lucide-react";
import { CondominiumLogo } from "@/components/condominium-logo";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { useSignOut } from "@/hooks/use-sign-out";
import { CONDOMINIUM } from "@/lib/condominium";
import { cn } from "@/lib/utils";
import { signOutStaff } from "../actions/sign-out";

const MENU_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard/ocorrencias", label: "Ocorrências", icon: TriangleAlertIcon },
  { href: "/dashboard/moradores", label: "Cadastro de Moradores", icon: UsersIcon },
];

const NEW_OCCURRENCE_PATH = "/dashboard/ocorrencias/nova";

const ITEM_CLASS_NAME =
  "flex min-h-11 w-full items-center gap-3 rounded-md px-4 py-2 text-left text-sidebar-foreground outline-none hover:bg-sidebar-accent/60 focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-5 [&_svg]:shrink-0";

/** Menu do dashboard, usado na lateral e no painel de telas pequenas. */
export function DashboardMenu({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { isPending, handleSignOut } = useSignOut(signOutStaff, "/login");

  return (
    <div className="flex h-full w-full flex-col gap-6 overflow-y-auto p-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <CondominiumLogo />
        <div>
          <p className="text-headline-md text-primary">{CONDOMINIUM.name}</p>
          <p className="text-sm text-muted-foreground">Administração</p>
        </div>
      </div>
      <nav aria-label="Menu do dashboard" className="flex flex-col gap-2">
        <Button asChild className="mb-4 h-12">
          <Link
            href={NEW_OCCURRENCE_PATH}
            onNavigate={onNavigate}
            aria-current={pathname === NEW_OCCURRENCE_PATH ? "page" : undefined}
          >
            <PlusIcon data-icon="inline-start" />
            Nova Ocorrência
          </Link>
        </Button>
        {MENU_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname !== NEW_OCCURRENCE_PATH &&
            (pathname === href || pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              onNavigate={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                ITEM_CLASS_NAME,
                isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
              )}
            >
              <Icon aria-hidden />
              <span className="text-label-md">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-col gap-4">
        <Separator className="bg-sidebar-border" />
        <Button
          variant="ghost"
          className={cn(ITEM_CLASS_NAME, "justify-start")}
          onClick={handleSignOut}
          disabled={isPending}
        >
          {isPending ? <Spinner /> : <LogOutIcon aria-hidden />}
          <span className="text-label-md">Sair</span>
        </Button>
      </div>
    </div>
  );
}
