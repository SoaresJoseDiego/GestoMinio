"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ListFilterIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { FilterSelect } from "@/components/occurrences/filter-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  CATEGORY_LABELS,
  OCCURRENCE_CATEGORIES,
  OCCURRENCE_STATUSES,
  STATUS_LABELS,
} from "@/lib/occurrences/constants";

const filtersSchema = z.object({
  status: z.enum(OCCURRENCE_STATUSES).nullable(),
  category: z.enum(OCCURRENCE_CATEGORIES).nullable(),
});

type FilterValues = z.infer<typeof filtersSchema>;

type OccurrenceFiltersFormProps = FilterValues & { onApply: (values: FilterValues) => void };

/** Filtros da equipe, aplicados só pelo botão Filtrar. */
export function OccurrenceFiltersForm({ status, category, onApply }: OccurrenceFiltersFormProps) {
  const { control, handleSubmit } = useForm<FilterValues>({
    resolver: zodResolver(filtersSchema),
    values: { status, category },
  });

  return (
    <Card>
      <CardContent>
        <form
          className="flex flex-col gap-4 sm:flex-row sm:items-end"
          onSubmit={handleSubmit(onApply)}
        >
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <FilterSelect
                id="filter-status"
                label="Status"
                allLabel="Todos os status"
                options={OCCURRENCE_STATUSES}
                labels={STATUS_LABELS}
                value={field.value}
                onChange={field.onChange}
                className="sm:max-w-60"
              />
            )}
          />
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <FilterSelect
                id="filter-category"
                label="Categoria"
                allLabel="Todas as categorias"
                options={OCCURRENCE_CATEGORIES}
                labels={CATEGORY_LABELS}
                value={field.value}
                onChange={field.onChange}
                className="sm:max-w-60"
              />
            )}
          />
          <Button type="submit" variant="secondary">
            <ListFilterIcon data-icon="inline-start" />
            Filtrar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
