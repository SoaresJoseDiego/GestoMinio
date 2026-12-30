import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isAuthApiError, isAuthSessionMissingError } from "@supabase/supabase-js";
import { createSessionClient } from "@/lib/supabase/server";
import { UnauthenticatedError } from "./errors";

export type Staff = { id: string; email: string };

/**
 * Funcionário da sessão, conferido no Supabase a cada requisição, ou nulo.
 * Uma falha de conexão é lançada, para não ser confundida com falta de sessão.
 */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    const isRejected = isAuthApiError(error) && error.status >= 400 && error.status < 500 && error.status !== 429;
    if (isAuthSessionMissingError(error) || isRejected) return null;
    throw new Error(`Falha ao conferir a sessão do funcionário: ${error.name}`);
  }
  if (data.user.is_anonymous) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
});

/** Use em toda leitura e ação da equipe (RN01, RN05). */
export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) throw new UnauthenticatedError();
  return staff;
}

/** Versão para páginas: sem sessão, leva ao login e guarda a página pedida. */
export async function requireStaffPage(path: string): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect(`/login?next=${encodeURIComponent(path)}`);
  return staff;
}
