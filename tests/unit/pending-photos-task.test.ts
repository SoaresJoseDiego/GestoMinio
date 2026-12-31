/** @jest-environment node */
import { POST } from "@/app/api/tarefas/fotos-pendentes/route";
import { getServerEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

jest.mock("@/lib/env", () => ({ getServerEnv: jest.fn() }));
jest.mock("@/lib/supabase/admin", () => ({ createAdminClient: jest.fn() }));

const SECRET = "s".repeat(32);
const rpc = jest.fn();
const remove = jest.fn();
const call = (authorization?: string) =>
  POST(new Request("http://localhost/api", { method: "POST", headers: authorization ? { authorization } : {} }));
const toRows = (size: number) => Array.from({ length: size }, (_, id) => ({ path: `pendentes/${id}` }));

beforeEach(() => {
  jest.resetAllMocks();
  jest.spyOn(console, "error").mockImplementation(() => {});
  jest.mocked(getServerEnv).mockReturnValue({ CRON_SECRET: SECRET } as never);
  jest.mocked(createAdminClient).mockReturnValue({ rpc, storage: { from: () => ({ remove }) } } as never);
  remove.mockImplementation(async (paths: string[]) => ({ data: paths, error: null }));
});

test.each([[undefined], ["Bearer errado"], ["Bearer "]])("recusa a autorização %s", async (value) => {
  expect((await call(value)).status).toBe(401);
  expect(rpc).not.toHaveBeenCalled();
});

test("sem segredo configurado, recusa todos", async () => {
  jest.mocked(getServerEnv).mockReturnValue({ CRON_SECRET: "" } as never);
  expect((await call("Bearer ")).status).toBe(401);
});

test("apaga em lotes até acabar", async () => {
  rpc.mockResolvedValueOnce({ data: toRows(1000), error: null }).mockResolvedValueOnce({ data: toRows(2), error: null });
  const response = await call(`Bearer ${SECRET}`);
  expect(await response.json()).toEqual({ removed: 1002 });
  expect(remove).toHaveBeenCalledTimes(2);
});

test("falha ao apagar interrompe e responde 500", async () => {
  rpc.mockResolvedValue({ data: toRows(1000), error: null });
  remove.mockResolvedValue({ data: null, error: { message: "x" } });
  expect((await call(`Bearer ${SECRET}`)).status).toBe(500);
  expect(remove).toHaveBeenCalledTimes(1);
});
