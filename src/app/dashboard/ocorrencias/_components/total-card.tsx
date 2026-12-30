import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const TONES = {
  all: { icon: "bg-secondary text-primary", value: "text-foreground" },
  inProgress: {
    icon: "bg-status-aberta text-status-aberta-foreground",
    value: "text-status-aberta-foreground",
  },
  resolved: {
    icon: "bg-status-resolvida text-status-resolvida-foreground",
    value: "text-status-resolvida-foreground",
  },
};

const numberFormatter = new Intl.NumberFormat("pt-BR");

type TotalCardProps = {
  label: string;
  /** Sem valor enquanto carrega. */
  value: number | undefined;
  /** A leitura falhou: avisa, em vez de mostrar zero. */
  isUnavailable: boolean;
  icon: LucideIcon;
  tone: keyof typeof TONES;
};

/** Cartão de um total. */
export function TotalCard({ label, value, isUnavailable, icon: Icon, tone }: TotalCardProps) {
  return (
    <Card>
      <CardContent className="flex-row items-center justify-between">
        <dl className="min-w-0">
          <dt className="text-muted-foreground">
            <span className="text-label-md">{label}</span>
          </dt>
          <dd className="flex h-14 items-center">
            {isUnavailable ? (
              <span className="text-base text-muted-foreground">Indisponível</span>
            ) : value === undefined ? (
              <Skeleton className="h-10 w-20" role="status" aria-label="Carregando" />
            ) : (
              <span className={cn("font-heading text-5xl font-bold", TONES[tone].value)}>
                {numberFormatter.format(value)}
              </span>
            )}
          </dd>
        </dl>
        <span
          aria-hidden="true"
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-full",
            TONES[tone].icon,
          )}
        >
          <Icon className="size-6" />
        </span>
      </CardContent>
    </Card>
  );
}
