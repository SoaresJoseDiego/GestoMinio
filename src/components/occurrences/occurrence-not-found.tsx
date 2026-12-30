import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

export function OccurrenceNotFound() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>
          <h1>Ocorrência não encontrada</h1>
        </EmptyTitle>
        <EmptyDescription>Confira o código ou volte à lista de ocorrências.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
