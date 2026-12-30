import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime, formatOccurrenceCode } from "@/lib/formatters";
import { CATEGORY_LABELS } from "@/lib/occurrences/constants";
import type { OccurrenceDetailData } from "@/lib/occurrences/types";
import { CategoryIcon } from "./category-icon";
import { OccurrencePhoto } from "./occurrence-photo";
import { StatusBadge } from "./status-badge";

type OccurrenceDetailsCardProps = {
  occurrence: OccurrenceDetailData;
  /** Rota da foto na área de quem está vendo. */
  photoSrc: string;
};

/** Dados da ocorrência que os dois públicos veem. */
export function OccurrenceDetailsCard({ occurrence, photoSrc }: OccurrenceDetailsCardProps) {
  const facts = [
    { label: "Local", value: occurrence.location },
    { label: "Aberta por", value: occurrence.authorName },
    { label: "Aberta em", value: formatDateTime(occurrence.createdAt) },
    ...(occurrence.statusChangedAt
      ? [{ label: "Status alterado em", value: formatDateTime(occurrence.statusChangedAt) }]
      : []),
  ];

  return (
    <Card>
      <CardContent className="gap-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-base font-medium text-primary">
            {formatOccurrenceCode(occurrence.number)}
          </p>
          <StatusBadge status={occurrence.status} />
        </div>
        <div className="flex items-start gap-3">
          <CategoryIcon category={occurrence.category} />
          <div className="min-w-0">
            <h1 className="text-headline-md wrap-anywhere">{occurrence.title}</h1>
            <p className="text-muted-foreground">{CATEGORY_LABELS[occurrence.category]}</p>
          </div>
        </div>
        <p className="text-base whitespace-pre-wrap wrap-anywhere">{occurrence.description}</p>
        <dl className="grid gap-4 border-t pt-4 sm:grid-cols-2">
          {facts.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
        {occurrence.hasPhoto && (
          <OccurrencePhoto src={photoSrc} alt={`Foto enviada em "${occurrence.title}"`} />
        )}
      </CardContent>
    </Card>
  );
}
