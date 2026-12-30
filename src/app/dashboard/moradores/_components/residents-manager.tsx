"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { LoadError } from "@/components/load-error";
import { PaginationFooter } from "@/components/pagination-footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { useUrlParams } from "@/hooks/use-url-params";
import { getErrorMessage } from "@/lib/action-result";
import { fetchJson } from "@/lib/api-client";
import type { Page } from "@/lib/pagination";
import { parseResidentFilters, residentKeys, type Resident } from "../types";
import { DeactivateResidentDialog } from "./deactivate-resident-dialog";
import { ResidentFormDialog } from "./resident-form-dialog";
import { ResidentSearchForm } from "./resident-search-form";
import { ResidentsTable } from "./residents-table";
import { useResidentMutations } from "./use-resident-mutations";

type OpenDialog =
  | { type: "form"; resident: Resident | null }
  | { type: "deactivate"; resident: Resident }
  | null;

/** Lista, busca e ações do cadastro de moradores. */
export function ResidentsManager({ staffId }: { staffId: string }) {
  const { searchParams, setParams } = useUrlParams();
  const filters = parseResidentFilters(searchParams);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const closeDialog = () => setDialog(null);
  useResetOnHide(closeDialog);

  const mutations = useResidentMutations(staffId);
  const { data, isPlaceholderData, isError, refetch } = useQuery({
    queryKey: residentKeys.list(staffId, filters),
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ busca: filters.term, pagina: String(filters.page) });
      return fetchJson<Page<Resident>>(`/api/equipe/moradores?${query}`, signal);
    },
    placeholderData: keepPreviousData,
  });

  const changeActive = (resident: Resident, isActive: boolean) =>
    mutations.setActive.mutate(
      { id: resident.id, isActive },
      { onSuccess: closeDialog, onError: (error) => toast.error(getErrorMessage(error)) },
    );

  const handleToggleActive = (resident: Resident) => {
    if (resident.isActive) setDialog({ type: "deactivate", resident });
    else changeActive(resident, true);
  };
  const handleCreate = () => setDialog({ type: "form", resident: null });
  const handleClearSearch = () => setParams({ busca: null, pagina: null });

  return (
    <>
      <ResidentSearchForm
        term={filters.term}
        onSearch={(term) => setParams({ busca: term, pagina: null })}
      />
      <div className="flex justify-end">
        <Button onClick={handleCreate}>
          <PlusIcon data-icon="inline-start" />
          Cadastrar morador
        </Button>
      </div>
      <Card className="gap-0 py-0" aria-busy={isPlaceholderData}>
        {isError ? (
          <LoadError title="Não foi possível carregar os moradores" onRetry={() => void refetch()} />
        ) : !data ? (
          <Skeleton className="h-96 w-full" />
        ) : data.total === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>
                {filters.term ? "Nenhum morador encontrado" : "Nenhum morador cadastrado"}
              </EmptyTitle>
              <EmptyDescription>
                {filters.term
                  ? `Nada corresponde a "${filters.term}".`
                  : "Cadastre o primeiro morador para que ele possa entrar com o email."}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              {filters.term ? (
                <Button variant="outline" onClick={handleClearSearch}>
                  Limpar busca
                </Button>
              ) : (
                <Button onClick={handleCreate}>Cadastrar primeiro morador</Button>
              )}
            </EmptyContent>
          </Empty>
        ) : (
          <>
            <ResidentsTable
              residents={data.items}
              isDisabled={mutations.setActive.isPending}
              onEdit={(resident) => setDialog({ type: "form", resident })}
              onToggleActive={handleToggleActive}
            />
            <div className="border-t p-4">
              <PaginationFooter
                page={data.page}
                total={data.total}
                onPageChange={(page) => setParams({ pagina: page > 1 ? String(page) : null })}
              />
            </div>
          </>
        )}
      </Card>
      {dialog?.type === "form" && (
        <ResidentFormDialog resident={dialog.resident} mutations={mutations} onClose={closeDialog} />
      )}
      {dialog?.type === "deactivate" && (
        <DeactivateResidentDialog
          resident={dialog.resident}
          isPending={mutations.setActive.isPending}
          onConfirm={() => changeActive(dialog.resident, false)}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
