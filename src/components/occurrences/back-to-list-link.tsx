import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Volta à lista com os filtros que estavam aplicados, mesmo depois de recarregar. */
export function BackToListLink({ href }: { href: string }) {
  return (
    <Button asChild variant="ghost" className="-ml-3 self-start">
      <Link href={href}>
        <ArrowLeftIcon data-icon="inline-start" />
        Voltar à lista
      </Link>
    </Button>
  );
}
