/** @jest-environment node */
import { createHash } from "node:crypto";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { AuthSessionMissingError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { saveResidentAction, setResidentActiveAction } from "@/app/dashboard/moradores/actions/residents";
import { changeStatusAction } from "@/app/dashboard/ocorrencias/[codigo]/actions/status";
import { RESIDENT_COOKIE } from "@/lib/auth/resident-cookie";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSessionClient } from "@/lib/supabase/server";
import { createCookieJar, createFakeDatabase } from "./fakes";

jest.mock("next/headers", () => ({ cookies: jest.fn() }));
jest.mock("@/lib/supabase/admin", () => ({ createAdminClient: jest.fn() }));
jest.mock("@/lib/supabase/server", () => ({ createSessionClient: jest.fn() }));

type Session = "equipe" | "morador";
type RouteHandler = (request: NextRequest, context: { params: Promise<{ codigo: string }> }) => Promise<Response>;

const TOKEN = "token-do-morador";
const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];

let database: ReturnType<typeof createFakeDatabase>;

/** Tabelas e funções consultadas, fora a conferência da própria sessão. */
const getDataReads = () => database.touched.filter((name) => name !== "resident_sessions");

function signInAs(session: Session) {
  const browser = createCookieJar();
  if (session === "morador") {
    browser.store.set(RESIDENT_COOKIE, TOKEN);
    database.tables.resident_sessions.push({
      resident_id: 1,
      token_hash: createHash("sha256").update(TOKEN).digest("hex"),
      expires_at: new Date(Date.now() + 60_000).toISOString(),
    });
  }
  jest.mocked(cookies).mockResolvedValue(browser.store as never);
  const getUser = async () =>
    session === "equipe"
      ? { data: { user: { id: "equipe-1", email: "equipe@exemplo.com" } }, error: null }
      : { data: { user: null }, error: new AuthSessionMissingError() };
  jest.mocked(createSessionClient).mockResolvedValue({ auth: { getUser } } as never);
}

/** Lê a pasta, para que uma rota nova sem conferência de sessão também seja testada. */
const listRoutes = (area: Session) =>
  readdirSync(join(process.cwd(), "src/app/api", area), { recursive: true, encoding: "utf8" })
    .map((path) => path.replaceAll("\\", "/"))
    .filter((path) => path.endsWith("route.ts"))
    .map((path) => `${area}/${path.slice(0, -"/route.ts".length)}`);

async function callRoute(route: string): Promise<Response[]> {
  const handlers: Record<string, RouteHandler> = await import(`@/app/api/${route}/route`);
  const methods = HTTP_METHODS.filter((method) => method in handlers);
  expect(methods).not.toHaveLength(0);
  return Promise.all(
    methods.map((method) =>
      handlers[method](new NextRequest(`http://localhost/api/${route}`, { method }), {
        params: Promise.resolve({ codigo: "1001" }),
      }),
    ),
  );
}

beforeEach(() => {
  database = createFakeDatabase();
  jest.mocked(createAdminClient).mockReturnValue(database.client as never);
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe.each<[Session, Session]>([
  ["equipe", "morador"],
  ["morador", "equipe"],
])("rotas de /api/%s", (area, otherSession) => {
  const routes = listRoutes(area);

  test("a pasta tem rotas para conferir", () => expect(routes).not.toHaveLength(0));

  test.each(routes)(`%s recusa a sessão de ${otherSession} sem consultar dados`, async (route) => {
    signInAs(otherSession);
    for (const response of await callRoute(route)) {
      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({ error: "sem_sessao" });
    }
    expect(getDataReads()).toEqual([]);
  });

  test.each(routes)(`%s aceita a sessão de ${area}`, async (route) => {
    signInAs(area);
    for (const response of await callRoute(route)) expect(response.status).not.toBe(401);
    expect(getDataReads()).not.toEqual([]);
  });
});

describe("actions da equipe", () => {
  const resident = {
    fullName: "Bruno Lima", email: "bruno@exemplo.com", tower: "A", apartment: "101", phone: "11999998888",
  };
  const actions: [string, () => Promise<unknown>][] = [
    ["cadastrar morador", () => saveResidentAction(resident)],
    ["editar morador", () => saveResidentAction(resident, 1)],
    ["desativar morador", () => setResidentActiveAction(1, false)],
    ["reativar morador", () => setResidentActiveAction(1, true)],
    ["mudar status", () => changeStatusAction({ occurrenceNumber: 1001, statusVersion: 0, status: "resolvida" })],
  ];

  test.each(actions)("morador não consegue %s", async (_name, run) => {
    signInAs("morador");
    expect(await run()).toMatchObject({ ok: false, code: "unauthenticated" });
    expect(getDataReads()).toEqual([]);
  });

  test.each(actions)("com sessão da equipe, %s chega ao banco", async (_name, run) => {
    signInAs("equipe");
    await run();
    expect(getDataReads()).not.toEqual([]);
  });
});
