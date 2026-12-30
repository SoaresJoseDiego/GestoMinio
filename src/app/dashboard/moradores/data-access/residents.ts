import "server-only";
import { requireStaff } from "@/lib/auth/staff";
import { loadPage, PAGE_SIZE, type Page } from "@/lib/pagination";
import type { ResidentData } from "@/lib/schemas/resident";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Resident, ResidentFilters } from "../types";

const UNIQUE_VIOLATION = "23505";

/** Moradores em ordem alfabética, com dados de contato. Só para a equipe. */
export async function listResidents({ term, page }: ResidentFilters): Promise<Page<Resident>> {
  await requireStaff();
  const supabase = createAdminClient();
  return loadPage(page, async (offset) => {
    const { data, error } = await supabase.rpc("search_residents", {
      p_term: term,
      p_limit: PAGE_SIZE,
      p_offset: offset,
    });
    if (error) throw new Error(`Falha ao listar moradores: ${error.code}`);
    return {
      total: data[0]?.total_count ?? 0,
      items: data.map((row) => ({
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        tower: row.tower,
        apartment: row.apartment,
        phone: row.phone,
        isActive: row.is_active,
      })),
    };
  });
}

/** Resultado de uma gravação: salvo, email já usado ou morador inexistente. */
export type SaveResidentResult =
  | { status: "saved" }
  | { status: "not_found" }
  | { status: "duplicated"; residentId: number; isActive: boolean };

/** Cadastra, ou edita quando há `id`. A unicidade do email é garantida pelo banco. */
export async function saveResident(
  resident: ResidentData,
  id?: number,
): Promise<SaveResidentResult> {
  await requireStaff();
  const supabase = createAdminClient();
  const values = {
    full_name: resident.fullName,
    email: resident.email,
    tower: resident.tower,
    apartment: resident.apartment,
    phone: resident.phone,
  };
  const { data, error } = await (id === undefined
    ? supabase.from("residents").insert(values).select("id")
    : supabase.from("residents").update(values).eq("id", id).select("id"));
  if (!error) return { status: data.length > 0 ? "saved" : "not_found" };
  if (error.code !== UNIQUE_VIOLATION) {
    throw new Error(`Falha ao salvar morador: ${error.code}`);
  }

  const existing = await supabase
    .from("residents")
    .select("id, is_active")
    .eq("email", resident.email)
    .single();
  if (existing.error) throw new Error(`Falha ao conferir o email: ${existing.error.code}`);
  return {
    status: "duplicated",
    residentId: existing.data.id,
    isActive: existing.data.is_active,
  };
}

/** Desativar também encerra as sessões abertas do morador. */
export async function changeResidentActive(id: number, isActive: boolean): Promise<boolean> {
  await requireStaff();
  const { data, error } = await createAdminClient().rpc("set_resident_active", {
    p_id: id,
    p_active: isActive,
  });
  if (error) throw new Error(`Falha ao mudar a situação do morador: ${error.code}`);
  return data;
}
