import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type OccurrenceStatus } from "@/lib/occurrences/constants";

/** Etiqueta de status: mesmo nome e mesma cor em todas as telas. */
export function StatusBadge({ status }: { status: OccurrenceStatus }) {
  return <Badge variant={status}>{STATUS_LABELS[status]}</Badge>;
}
