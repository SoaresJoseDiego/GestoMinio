import { getPhotoProblem } from "@/lib/occurrences/photo-rules";
import { createOccurrenceSchema, occurrenceSchema } from "@/lib/schemas/occurrence";

const VALID = { title: "Vazam", description: "Goteira na", category: "limpeza", location: "Sub" };
const isValid = (changes: Partial<typeof VALID>) =>
  occurrenceSchema.safeParse({ ...VALID, ...changes }).success;

test.each([
  ["title", 5, 100],
  ["description", 10, 2000],
  ["location", 3, 120],
] as const)("%s aceita de %i a %i caracteres", (field, min, max) => {
  expect(isValid({ [field]: "a".repeat(min) })).toBe(true);
  expect(isValid({ [field]: "a".repeat(max) })).toBe(true);
  expect(isValid({ [field]: "a".repeat(min - 1) })).toBe(false);
  expect(isValid({ [field]: "a".repeat(max + 1) })).toBe(false);
  expect(isValid({ [field]: ` ${"a".repeat(min - 1)} ` })).toBe(false);
  expect(isValid({ [field]: "😀".repeat(max) })).toBe(true);
});

test("recusa categoria fora da lista e remove o caractere nulo", () => {
  expect(isValid({ category: "" })).toBe(false);
  expect(isValid({ category: "elevador" })).toBe(false);
  expect(occurrenceSchema.parse({ ...VALID, title: "Vaza\u0000mento" }).title).toBe("Vazamento");
});

test("descarta autor e status enviados por fora", () => {
  const parsed = createOccurrenceSchema.parse({
    ...VALID, submissionId: "0b0f4c0e-6a3c-4b53-8f0e-1d2c3b4a5f60", photoId: null,
    resident_id: 99, author_type: "staff", status: "resolvida",
  });
  expect(Object.keys(parsed).sort()).toEqual([
    "category", "description", "location", "photoId", "submissionId", "title",
  ]);
});

test.each([
  ["image/jpeg", 5 * 1024 * 1024, null],
  ["image/png", 8 * 1024 * 1024, "limite de 5 MB"],
  ["image/heic", 1000, "Formato não aceito"],
  ["", 1000, "Formato não aceito"],
])("foto %s com %i bytes", (type, size, problem) => {
  const result = getPhotoProblem({ type, size });
  if (problem) expect(result).toContain(problem);
  else expect(result).toBeNull();
});
