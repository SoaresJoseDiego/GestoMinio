/** @jest-environment node */
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { enterAsResident } from "@/app/actions/enter-as-resident";
import { signOutResident } from "@/app/ocorrencias/actions/sign-out";
import { UnauthenticatedError } from "@/lib/auth/errors";
import { getResident, requireResident, startResidentSession } from "@/lib/auth/resident";
import { RESIDENT_COOKIE } from "@/lib/auth/resident-cookie";
import { createAdminClient } from "@/lib/supabase/admin";
import { createCookieJar, createFakeDatabase } from "./fakes";

jest.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: jest.fn() }));
jest.mock("@/lib/env", () => ({ getServerEnv: () => ({ CLIENT_IP_HEADER: undefined }) }));
jest.mock("@/lib/supabase/admin", () => ({ createAdminClient: jest.fn() }));

const THIRTY_DAYS_IN_SECONDS = 30 * 24 * 60 * 60;
const ONE_MINUTE_IN_MS = 60_000;
const EMAIL = "ana@exemplo.com";
const TOKEN = "token-do-navegador";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

let database: ReturnType<typeof createFakeDatabase>;
let browser: ReturnType<typeof createCookieJar>;

beforeEach(() => {
  database = createFakeDatabase();
  browser = createCookieJar();
  jest.mocked(createAdminClient).mockReturnValue(database.client as never);
  jest.mocked(cookies).mockResolvedValue(browser.store as never);
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

const addSession = (token: string, remainingInMs = ONE_MINUTE_IN_MS) =>
  database.tables.resident_sessions.push({
    resident_id: 1,
    token_hash: sha256(token),
    expires_at: new Date(Date.now() + remainingInMs).toISOString(),
  });

describe("leitura da sessão", () => {
  test("token válido de morador ativo identifica o morador", async () => {
    addSession(TOKEN);
    browser.store.set(RESIDENT_COOKIE, TOKEN);
    expect(await requireResident()).toEqual({ id: 1, name: "Ana Souza" });
  });

  test.each([
    ["sem cookie", () => browser.jar.clear()],
    ["token inexistente", () => browser.store.set(RESIDENT_COOKIE, "outro-token")],
    ["hash do banco usado como token", () => browser.store.set(RESIDENT_COOKIE, sha256(TOKEN))],
    ["sessão vencida", () => {
      database.tables.resident_sessions = [];
      addSession(TOKEN, -ONE_MINUTE_IN_MS);
    }],
    ["morador inativo", () => {
      database.tables.residents[0].is_active = false;
    }],
  ])("%s é falta de sessão", async (_name, change) => {
    addSession(TOKEN);
    browser.store.set(RESIDENT_COOKIE, TOKEN);
    change();
    expect(await getResident()).toBeNull();
    await expect(requireResident()).rejects.toThrow(UnauthenticatedError);
  });
});

describe("entrada", () => {
  test("cria a sessão do morador do email e guarda só o hash do token", async () => {
    database.tables.residents.unshift({ id: 2, full_name: "Bruno Lima", email: "bruno@exemplo.com", is_active: true });
    const startedAt = Date.now();
    expect(await enterAsResident({ email: "  ANA@Exemplo.com " })).toEqual({ ok: true, data: undefined });
    const finishedAt = Date.now();

    const token = browser.jar.get(RESIDENT_COOKIE)?.value ?? "";
    expect(Buffer.from(token, "base64url")).toHaveLength(32);
    const [session, ...others] = database.tables.resident_sessions;
    expect(others).toHaveLength(0);
    expect(session).toMatchObject({ resident_id: 1, token_hash: sha256(token) });
    expect(JSON.stringify(session)).not.toContain(token);

    const expiresAt = Date.parse(String(session.expires_at));
    expect(expiresAt).toBeGreaterThanOrEqual(startedAt + THIRTY_DAYS_IN_SECONDS * 1000);
    expect(expiresAt).toBeLessThanOrEqual(finishedAt + THIRTY_DAYS_IN_SECONDS * 1000);
    expect(await getResident()).toEqual({ id: 1, name: "Ana Souza" });
  });

  test.each([["production", true], ["development", false]])(
    "em %s, o cookie é inacessível a scripts e secure é %s",
    async (nodeEnv, secure) => {
      // Só a gravação do cookie: em produção, a action exige também o cabeçalho de IP.
      jest.replaceProperty(process, "env", { ...process.env, NODE_ENV: nodeEnv as "production" });
      await startResidentSession(1);
      expect(browser.jar.get(RESIDENT_COOKIE)?.options).toEqual({
        httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: THIRTY_DAYS_IN_SECONDS,
      });
    },
  );

  test("email inexistente e morador inativo têm a mesma recusa, sem sessão, e contam para o limite", async () => {
    const unknown = await enterAsResident({ email: "ninguem@exemplo.com" });
    database.tables.residents[0].is_active = false;
    const inactive = await enterAsResident({ email: EMAIL });

    expect(unknown).toMatchObject({ ok: false, code: "validation" });
    expect(inactive).toEqual(unknown);
    expect(database.tables.resident_sessions).toHaveLength(0);
    expect(browser.jar.size).toBe(0);
    expect(database.tables.access_attempts).toHaveLength(2);
  });

  test("IP bloqueado não consulta o morador nem cria sessão, mesmo com email válido", async () => {
    database.state.isBlocked = true;
    expect(await enterAsResident({ email: EMAIL })).toMatchObject({ ok: false, code: "rate_limited" });
    expect(database.touched).toEqual(["register_access_attempt"]);
    expect(database.tables.resident_sessions).toHaveLength(0);
    expect(browser.jar.size).toBe(0);
  });
});

describe("saída", () => {
  beforeEach(() => {
    addSession(TOKEN);
    addSession("outro-aparelho");
    browser.store.set(RESIDENT_COOKIE, TOKEN);
  });

  test("invalida o token no banco, apaga o cookie e preserva os outros aparelhos", async () => {
    expect(await signOutResident()).toEqual({ ok: true, data: undefined });
    expect(browser.jar.has(RESIDENT_COOKIE)).toBe(false);
    expect(database.tables.resident_sessions.map((row) => row.token_hash)).toEqual([sha256("outro-aparelho")]);

    browser.store.set(RESIDENT_COOKIE, TOKEN);
    expect(await getResident()).toBeNull();
  });

  test("falha do banco não é informada como sucesso", async () => {
    database.state.failOn = "delete resident_sessions";
    expect(await signOutResident()).toMatchObject({ ok: false, code: "unexpected" });
    expect(database.tables.resident_sessions).toHaveLength(2);
  });
});
