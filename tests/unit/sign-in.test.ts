/** @jest-environment node */
import { AuthApiError } from "@supabase/supabase-js";
import { signIn } from "@/app/login/actions/sign-in";
import { forgetAttempt, registerAttempt } from "@/lib/rate-limit";
import { createSessionClient } from "@/lib/supabase/server";

jest.mock("next/headers", () => ({ headers: async () => new Headers() }));
jest.mock("@/lib/env", () => ({ getServerEnv: () => ({}) }));
jest.mock("@/lib/supabase/admin", () => ({ createAdminClient: jest.fn() }));
jest.mock("@/lib/supabase/server", () => ({ createSessionClient: jest.fn() }));
jest.mock("@/lib/rate-limit", () => ({
  ...jest.requireActual("@/lib/rate-limit"),
  registerAttempt: jest.fn(),
  forgetAttempt: jest.fn(),
}));

const signInWithPassword = jest.fn();
const enter = (attemptId: number | null, error: Error | null) => {
  jest.mocked(registerAttempt).mockResolvedValue(attemptId);
  jest.mocked(createSessionClient).mockResolvedValue({ auth: { signInWithPassword } } as never);
  signInWithPassword.mockResolvedValue({ error });
  return signIn({ email: "equipe@exemplo.com", password: "senha-de-teste" });
};

beforeEach(() => {
  jest.resetAllMocks();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

test("IP bloqueado não chega a conferir a senha", async () => {
  expect(await enter(null, null)).toMatchObject({
    ok: false, code: "rate_limited", message: expect.stringContaining("10 minutos"),
  });
  expect(signInWithPassword).not.toHaveBeenCalled();
});

test("senha recusada conta para o limite", async () => {
  expect(await enter(7, new AuthApiError("x", 400, "invalid_credentials"))).toMatchObject({ code: "validation" });
  expect(forgetAttempt).not.toHaveBeenCalled();
});

test.each([
  ["sucesso", null, { ok: true }],
  ["limite do Supabase", new AuthApiError("x", 429, undefined), { code: "rate_limited" }],
  ["falha do serviço", new AuthApiError("x", 500, undefined), { code: "unexpected" }],
])("%s não conta para o limite", async (_name, error, expected) => {
  expect(await enter(7, error)).toMatchObject(expected);
  expect(forgetAttempt).toHaveBeenCalledWith(7);
});
