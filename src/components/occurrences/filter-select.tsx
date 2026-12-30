"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** O Select não aceita valor vazio; este representa a ausência de filtro. */
const ALL = "todos";

type FilterSelectProps<T extends string> = {
  id: string;
  label: string;
  allLabel: string;
  options: readonly T[];
  labels: Record<T, string>;
  value: T | null;
  onChange: (value: T | null) => void;
  className?: string;
};

/** Filtro de um valor por vez, com a opção de mostrar todos. */
export function FilterSelect<T extends string>({
  id,
  label,
  allLabel,
  options,
  labels,
  value,
  onChange,
  className,
}: FilterSelectProps<T>) {
  const handleChange = (next: string) =>
    onChange(options.find((option) => option === next) ?? null);

  return (
    <Field className={cn("min-w-0", className)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value ?? ALL} onValueChange={handleChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            <SelectItem value={ALL}>{allLabel}</SelectItem>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {labels[option]}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}
