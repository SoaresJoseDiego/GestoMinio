"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { SearchIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const searchSchema = z.object({ term: z.string().trim() });

type ResidentSearchFormProps = { term: string; onSearch: (term: string) => void };

/** Busca por nome, email ou apartamento. */
export function ResidentSearchForm({ term, onSearch }: ResidentSearchFormProps) {
  const { register, handleSubmit } = useForm({
    resolver: zodResolver(searchSchema),
    values: { term },
  });

  return (
    <Card>
      <CardContent>
        <form
          role="search"
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={handleSubmit((values) => onSearch(values.term))}
        >
          <Field>
            <FieldLabel htmlFor="resident-search">Buscar morador</FieldLabel>
            <Input
              id="resident-search"
              type="search"
              placeholder="Nome, email ou apartamento"
              maxLength={100}
              {...register("term")}
            />
          </Field>
          <Button type="submit" variant="secondary">
            <SearchIcon data-icon="inline-start" />
            Buscar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
