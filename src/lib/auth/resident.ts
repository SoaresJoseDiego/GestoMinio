import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { UnauthenticatedError } from "./errors";
import { RESIDENT_COOKIE } from "./resident-cookie";

export type ResidentUser = { id: number; name: string };

const TOKEN_SIZE_IN_BYTES = 32;
const SESSION_DURATION_IN_SECONDS = 30 * 24 * 60 * 60;

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/**
 * Morador da sessão, ou nulo. Validade e situação são conferidas no banco a cada requisição,
 * por isso um morador desativado perde o acesso na leitura ou ação seguinte.
 */
export const getResident = cache(async (): Promise<ResidentUser | null> => {
  const token = (await cookies()).get(RESIDENT_COOKIE)?.value;
  if (!token) return null;
  // A validade depende da hora atual, que não pode ser fixada em uma pré-renderização.
  await io();
  const { data, error } = await createAdminClient()
    .from("resident_sessions")
    .select("residents!inner(id, full_name)")
    .eq("token_hash", sha256(token))
    .gt("expires_at", new Date().toISOString())
    .eq("residents.is_active", true)
    .maybeSingle();
  if (error) throw new Error(`Falha ao conferir a sessão do morador: ${error.code}`);
  return data && { id: data.residents.id, name: data.residents.full_name };
});

/** Use em toda leitura e ação da área do morador (RN02, RN05). */
export async function requireResident(): Promise<ResidentUser> {
  const resident = await getResident();
  if (!resident) throw new UnauthenticatedError();
  return resident;
}

/** Versão para páginas: sem sessão, leva à entrada e guarda a página pedida. */
export async function requireResidentPage(path: string): Promise<ResidentUser> {
  const resident = await getResident();
  if (!resident) redirect(`/?next=${encodeURIComponent(path)}`);
  return resident;
}

/** Cria a sessão no banco e grava o token no cookie. Chame só em Server Actions. */
export async function startResidentSession(residentId: number) {
  await endResidentSession();
  const token = randomBytes(TOKEN_SIZE_IN_BYTES).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_IN_SECONDS * 1000);
  const { error } = await createAdminClient().from("resident_sessions").insert({
    resident_id: residentId,
    token_hash: sha256(token),
    expires_at: expiresAt.toISOString(),
  });
  if (error) throw new Error(`Falha ao criar a sessão do morador: ${error.code}`);

  (await cookies()).set(RESIDENT_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_IN_SECONDS,
  });
}

/** Apaga a sessão atual do banco e do navegador, se houver. */
export async function endResidentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(RESIDENT_COOKIE)?.value;
  if (!token) return;
  const { error } = await createAdminClient()
    .from("resident_sessions")
    .delete()
    .eq("token_hash", sha256(token));
  if (error) throw new Error(`Falha ao encerrar a sessão do morador: ${error.code}`);
  cookieStore.delete(RESIDENT_COOKIE);
}
