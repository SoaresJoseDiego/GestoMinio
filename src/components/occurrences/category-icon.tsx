import { CATEGORY_ICONS, type OccurrenceCategory } from "@/lib/occurrences/constants";

/** Ícone próprio da categoria. O nome sempre aparece em texto ao lado. */
export function CategoryIcon({ category }: { category: OccurrenceCategory }) {
  const Icon = CATEGORY_ICONS[category];
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
      <Icon className="size-4" aria-hidden />
    </span>
  );
}
