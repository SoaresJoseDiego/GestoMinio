import { PencilIcon, UserCheckIcon, UserXIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPhone, formatUnit } from "@/lib/formatters";
import type { Resident } from "../types";

type ResidentsTableProps = {
  residents: Resident[];
  isDisabled: boolean;
  onEdit: (resident: Resident) => void;
  onToggleActive: (resident: Resident) => void;
};

export function ResidentsTable({
  residents,
  isDisabled,
  onEdit,
  onToggleActive,
}: ResidentsTableProps) {
  return (
    <Table>
      <TableHeader className="bg-muted">
        <TableRow>
          <TableHead className="px-4">Nome</TableHead>
          <TableHead className="px-4">Torre / Apto</TableHead>
          <TableHead className="px-4">Email</TableHead>
          <TableHead className="px-4">Telefone</TableHead>
          <TableHead className="px-4">Situação</TableHead>
          <TableHead className="px-4 text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {residents.map((resident) => (
          <TableRow key={resident.id}>
            <TableCell className="min-w-44 px-4 font-medium whitespace-normal wrap-anywhere">
              {resident.fullName}
            </TableCell>
            <TableCell className="px-4">{formatUnit(resident.tower, resident.apartment)}</TableCell>
            <TableCell className="min-w-52 px-4 whitespace-normal wrap-anywhere">
              {resident.email}
            </TableCell>
            <TableCell className="px-4">{formatPhone(resident.phone)}</TableCell>
            <TableCell className="px-4">
              <Badge variant={resident.isActive ? "secondary" : "outline"}>
                {resident.isActive ? "Ativo" : "Inativo"}
              </Badge>
            </TableCell>
            <TableCell className="px-4 text-right">
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Editar ${resident.fullName}`}
                title="Editar"
                disabled={isDisabled}
                onClick={() => onEdit(resident)}
              >
                <PencilIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${resident.isActive ? "Desativar" : "Reativar"} ${resident.fullName}`}
                title={resident.isActive ? "Desativar" : "Reativar"}
                disabled={isDisabled}
                onClick={() => onToggleActive(resident)}
              >
                {resident.isActive ? <UserXIcon /> : <UserCheckIcon />}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
