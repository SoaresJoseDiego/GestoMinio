import { createCommentSchema } from "@/lib/schemas/comment";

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
