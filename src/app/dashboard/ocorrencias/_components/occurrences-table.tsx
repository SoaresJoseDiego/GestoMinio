import Link from "next/link";
import { EyeIcon } from "lucide-react";
import { CategoryIcon } from "@/components/occurrences/category-icon";
import { StatusBadge } from "@/components/occurrences/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatOccurrenceCode } from "@/lib/formatters";
import { CATEGORY_LABELS } from "@/lib/occurrences/constants";
import type { OccurrenceListItem } from "@/lib/occurrences/types";

type OccurrencesTableProps = {
  occurrences: OccurrenceListItem[];
  /** Filtros atuais, levados ao detalhe para que voltar os restaure. */
  query: string;
};

export function OccurrencesTable({ occurrences, query }: OccurrencesTableProps) {
  return (
    <Table>
      <TableHeader className="bg-muted">
        <TableRow>
          <TableHead className="px-4">ID</TableHead>
          <TableHead className="px-4">Categoria / Título</TableHead>
          <TableHead className="px-4">Local</TableHead>
          <TableHead className="px-4">Data</TableHead>
          <TableHead className="px-4">Status</TableHead>
          <TableHead className="px-4 text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {occurrences.map((occurrence) => {
          const code = formatOccurrenceCode(occurrence.number);
          return (
            <TableRow key={occurrence.number}>
              <TableCell className="px-4 font-medium text-primary">{code}</TableCell>
              <TableCell className="min-w-64 px-4 whitespace-normal">
                <div className="flex items-center gap-3">
                  <CategoryIcon category={occurrence.category} />
                  <div className="min-w-0">
                    <p className="font-medium wrap-anywhere">{occurrence.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {CATEGORY_LABELS[occurrence.category]}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="min-w-40 px-4 whitespace-normal text-muted-foreground wrap-anywhere">
                {occurrence.location}
              </TableCell>
              <TableCell className="px-4 text-muted-foreground">
                {formatDate(occurrence.createdAt)}
              </TableCell>
              <TableCell className="px-4">
                <StatusBadge status={occurrence.status} />
              </TableCell>
              <TableCell className="px-4 text-right">
                <Button asChild variant="ghost" size="icon">
                  <Link
                    href={`/dashboard/ocorrencias/${occurrence.number}${query}`}
                    aria-label={`Ver detalhes de ${code}`}
                    title="Ver detalhes"
                  >
                    <EyeIcon />
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
