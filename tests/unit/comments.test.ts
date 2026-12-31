/** @jest-environment node */
import { createComment, deleteComment, queryComments } from "@/lib/occurrences/comments";
import { createAdminClient } from "@/lib/supabase/admin";

jest.mock("@/lib/supabase/admin", () => ({ createAdminClient: jest.fn() }));

const STAFF_ID = "7b0c3b9e-0f39-4b52-9a58-0a4f6c1d2e3f";
const COLLEAGUE_ID = "11111111-0f39-4b52-9a58-0a4f6c1d2e3f";
const resident = { type: "resident", id: 1 } as const;
const staff = { type: "staff", id: STAFF_ID } as const;

const row = (id: number, values: object = {}) => ({
  id, body: "Oi", author_type: "resident", resident_id: 1, staff_id: null,
  created_at: "2026-12-30T12:00:00Z", residents: { full_name: "Ana" }, ...values,
});
const staffRow = (id: number, staffId: string | null) =>
  row(id, { author_type: "staff", resident_id: null, staff_id: staffId, residents: null });

const rpc = jest.fn();
const is = jest.fn();

/** Cada consulta consome a próxima resposta, na ordem em que o código as faz. */
function mockResponses(...responses: { data: unknown; error?: { code: string } }[]) {
  const from = () => {
    const response = { error: null, ...responses.shift() };
    const query: Record<string, unknown> = {
      is: (...args: unknown[]) => (is(...args), query),
      then: (resolve: (value: unknown) => void) => resolve(response),
    };
    for (const method of ["select", "insert", "eq", "order", "range", "single", "maybeSingle"]) {
      query[method] = () => query;
    }
    return query;
  };
  jest.mocked(createAdminClient).mockReturnValue({ from, rpc } as never);
}

beforeEach(() => jest.resetAllMocks());

describe("leitura", () => {
  const rows = [row(1), row(2, { resident_id: 2 }), staffRow(3, STAFF_ID), staffRow(4, COLLEAGUE_ID), staffRow(5, null)];

  test.each([
    ["morador", resident, [1]],
    ["funcionário", staff, [3]],
  ])("%s só reconhece os próprios comentários", async (_name, viewer, own) => {
    mockResponses({ data: { id: 10 } }, { data: rows });
    const comments = await queryComments(1042, viewer);
    expect(comments?.filter(({ isOwn }) => isOwn).map(({ id }) => id)).toEqual(own);
  });

  test("não busca os excluídos nem entrega o identificador do autor", async () => {
    mockResponses({ data: { id: 10 } }, { data: rows });
    const comments = await queryComments(1042, resident);
    expect(is).toHaveBeenCalledWith("deleted_at", null);
    for (const comment of comments ?? []) {
      expect(Object.keys(comment).sort()).toEqual(
        ["authorName", "body", "createdAt", "id", "isOwn", "isStaff"],
      );
    }
  });
});

describe("envio repetido", () => {
  const input = { occurrenceNumber: 1042, submissionId: STAFF_ID, body: "Oi" };
  const repeat = (found: object) => {
    mockResponses({ data: { id: 10 } }, { data: null, error: { code: "23505" } }, { data: found });
    rpc.mockResolvedValue({ data: 1, error: null });
    return createComment(resident, input);
  };

  test("devolve o já publicado como próprio", async () => {
    expect(await repeat(row(1, { deleted_at: null }))).toMatchObject({ ok: true, data: { id: 1, isOwn: true } });
  });
  test("não traz de volta um comentário excluído", async () => {
    expect(await repeat(row(1, { deleted_at: "2026-12-31T12:00:00Z" }))).toMatchObject({
      ok: false, code: "conflict", message: expect.stringContaining("excluído"),
    });
  });
});

test("autor acima do limite não publica", async () => {
  mockResponses();
  rpc.mockResolvedValue({ data: null, error: null });
  const input = { occurrenceNumber: 1042, submissionId: STAFF_ID, body: "Oi" };
  expect(await createComment(resident, input)).toMatchObject({ ok: false, code: "rate_limited" });
});

describe("exclusão", () => {
  const input = { occurrenceNumber: 1042, commentId: 7 };
  const remove = (response: object, author: typeof resident | typeof staff = resident) => {
    mockResponses();
    rpc.mockResolvedValue({ error: null, ...response });
    return deleteComment(author, input);
  };

  test("o autor é o da sessão", async () => {
    expect(await remove({ data: "deleted" })).toEqual({ ok: true, data: undefined });
    await remove({ data: "deleted" }, staff);
    const target = { p_comment_id: 7, p_occurrence_number: 1042 };
    expect(rpc.mock.calls).toEqual([
      ["delete_comment", { ...target, p_resident_id: 1 }],
      ["delete_comment", { ...target, p_staff_id: STAFF_ID }],
    ]);
  });
  test.each([
    ["not_found", "não foi encontrado"],
    ["closed", "encerrada"],
  ])("%s vira uma recusa compreensível", async (data, message) => {
    expect(await remove({ data })).toMatchObject({
      ok: false, code: "conflict", message: expect.stringContaining(message),
    });
  });
  test("dados inválidos não chegam ao banco", async () => {
    expect(await deleteComment(resident, { ...input, commentId: "7" })).toMatchObject({ code: "validation" });
    expect(rpc).not.toHaveBeenCalled();
  });
  test("falha do banco e resposta desconhecida não contam como sucesso", async () => {
    await expect(remove({ data: null, error: { code: "57014" } })).rejects.toThrow("57014");
    await expect(remove({ data: "outra" })).rejects.toThrow("inesperada");
  });
});
