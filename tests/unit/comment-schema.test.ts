import { createCommentSchema, deleteCommentSchema } from "@/lib/schemas/comment";

const base = { occurrenceNumber: 1042, submissionId: "7b0c3b9e-0f39-4b52-9a58-0a4f6c1d2e3f" };
const parse = (body: string) => createCommentSchema.safeParse({ ...base, body });

test.each(["", "   ", "a".repeat(1001)])("recusa texto fora do limite", (body) => {
  expect(parse(body).success).toBe(false);
});
test.each(["a", "😀".repeat(1000), ` ${"a".repeat(1000)} `])("aceita os limites", (body) => {
  expect(parse(body).success).toBe(true);
});
test("autor enviado pelo formulário é descartado", () => {
  expect(createCommentSchema.parse({ ...base, body: "oi", resident_id: 9 })).not.toHaveProperty("resident_id");
});

test.each([0, -1, 1.5, "1", undefined])("exclusão recusa o comentário %s", (commentId) => {
  expect(deleteCommentSchema.safeParse({ occurrenceNumber: 1042, commentId }).success).toBe(false);
});
test("exclusão descarta o autor enviado pela tela", () => {
  const input = { occurrenceNumber: 1042, commentId: 7 };
  expect(deleteCommentSchema.parse({ ...input, resident_id: 9 })).toEqual(input);
});
