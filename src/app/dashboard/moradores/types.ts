import { parsePage } from "@/lib/pagination";

const TERM_MAX_LENGTH = 100;

export type Resident = {
  id: number;
  fullName: string;
  email: string;
  tower: string;
  apartment: string;
  phone: string;
  isActive: boolean;
};

export type ResidentFilters = { term: string; page: number };

/** Lê busca e página do endereço, no servidor e no navegador. */
export function parseResidentFilters(params: URLSearchParams): ResidentFilters {
  return {
    term: (params.get("busca") ?? "").trim().slice(0, TERM_MAX_LENGTH),
    page: parsePage(params.get("pagina")),
  };
}

/** A chave leva o funcionário para que o cache nunca passe de uma conta a outra. */
export const residentKeys = {
  all: (staffId: string) => ["equipe", staffId, "moradores"] as const,
  list: (staffId: string, filters: ResidentFilters) =>
    [...residentKeys.all(staffId), filters] as const,
};
