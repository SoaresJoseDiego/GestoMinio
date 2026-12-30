import Link from "next/link";
import { CategoryIcon } from "@/components/occurrences/category-icon";
import { StatusBadge } from "@/components/occurrences/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, formatOccurrenceCode } from "@/lib/formatters";
import { CATEGORY_LABELS } from "@/lib/occurrences/constants";
import type { ResidentOccurrenceListItem } from "@/lib/occurrences/types";

type ResidentOccurrenceCardProps = { occurrence: ResidentOccurrenceListItem; href: string };

/** Cartão inteiro clicável; o link fica no título, para leitores de tela. */
export function ResidentOccurrenceCard({ occurrence, href }: ResidentOccurrenceCardProps) {
  return (
    <Card className="relative transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-muted/50">
      <CardContent>
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium text-primary">
            {formatOccurrenceCode(occurrence.number)}
          </span>
          <StatusBadge status={occurrence.status} />
        </div>
        <div className="flex items-start gap-3">
          <CategoryIcon category={occurrence.category} />
          <div className="min-w-0">
            <h2 className="text-base font-semibold wrap-anywhere">
              <Link href={href} className="outline-none after:absolute after:inset-0">
                {occurrence.title}
              </Link>
            </h2>
            <p className="text-muted-foreground wrap-anywhere">
              {CATEGORY_LABELS[occurrence.category]} · {occurrence.location}
            </p>
          </div>
        </div>
        <p className="text-muted-foreground wrap-anywhere">
          {formatDate(occurrence.createdAt)} · {occurrence.authorName}
        </p>
      </CardContent>
    </Card>
  );
}
