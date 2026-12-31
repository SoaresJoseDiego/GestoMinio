/** @jest-environment node */
import { AuthApiError, AuthSessionMissingError } from "@supabase/supabase-js";
import { UnauthenticatedError } from "@/lib/auth/errors";
import { getStaff, requireStaff } from "@/lib/auth/staff";
import { createSessionClient } from "@/lib/supabase/server";

jest.mock("@/lib/supabase/server", () => ({ createSessionClient: jest.fn() }));

const mockUser = (user: object | null, error: Error | null = null) =>
  jest.mocked(createSessionClient).mockResolvedValue({
    auth: { getUser: async () => ({ data: { user }, error }) },
  } as never);

test("conta autenticada é reconhecida como funcionário", async () => {
  mockUser({ id: "equipe-1", email: "equipe@exemplo.com", is_anonymous: false });
  expect(await requireStaff()).toEqual({ id: "equipe-1", email: "equipe@exemplo.com" });
});

test.each([
  ["sem sessão", null, new AuthSessionMissingError()],
  ["token recusado", null, new AuthApiError("x", 403, "bad_jwt")],
  ["conta removida", null, new AuthApiError("x", 403, "user_not_found")],
  ["usuário anônimo", { id: "anonimo", is_anonymous: true }, null],
])("%s não dá acesso de funcionário", async (_name, user, error) => {
  mockUser(user, error);
  expect(await getStaff()).toBeNull();
  await expect(requireStaff()).rejects.toThrow(UnauthenticatedError);
});
