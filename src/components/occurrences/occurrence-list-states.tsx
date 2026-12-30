import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";

type NoOccurrencesProps = {
  hasFilters: boolean;
  onClearFilters: () => void;
  /** Ação oferecida quando ainda não há nenhuma ocorrência. */
  children?: ReactNode;
};

/** Lista vazia: sem nenhum registro ou sem resultado para os filtros. */
export function NoOccurrences({ hasFilters, onClearFilters, children }: NoOccurrencesProps) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>
          {hasFilters ? "Nenhuma ocorrência encontrada" : "Nenhuma ocorrência registrada"}
        </EmptyTitle>
        <EmptyDescription>
          {hasFilters
            ? "Nenhuma ocorrência corresponde aos filtros escolhidos."
            : "As ocorrências abertas por moradores e pela equipe aparecem aqui."}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        {hasFilters ? (
          <Button variant="outline" onClick={onClearFilters}>
            Limpar filtros
          </Button>
        ) : (
          children
        )}
      </EmptyContent>
    </Empty>
  );
}

export function OccurrenceListSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Carregando ocorrências">
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
