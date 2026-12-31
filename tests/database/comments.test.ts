/** @jest-environment node */
import { randomUUID } from "node:crypto";
import { STAFF_ID, client, createOccurrence, createResident, setStatus } from "./helpers";

type Author = { residentId?: string; staffId?: string };

async function createComment(occurrenceId: string, { residentId, staffId }: Author) {
  const { rows } = await client.query(
    `insert into comments (occurrence_id, body, author_type, resident_id, staff_id, submission_id)
     values ($1, 'Oi', $2, $3, $4, $5) returning id`,
    [occurrenceId, staffId ? "staff" : "resident", residentId, staffId, randomUUID()],
  );
  return rows[0].id as string;
}

async function deleteComment(id: string, number: string, { residentId, staffId }: Author) {
  const { rows } = await client.query("select delete_comment($1, $2, $3, $4) as result", [
    id, number, residentId, staffId,
  ]);
  return rows[0].result as string;
}

async function readComment(id: string) {
  const { rows } = await client.query("select body, deleted_at from comments where id = $1", [id]);
  return rows[0] as { body: string; deleted_at: Date | null };
}

const staff = { staffId: STAFF_ID };

describe("exclusão de comentário", () => {
  test("o morador exclui o próprio; texto e ocorrência não mudam", async () => {
    const occurrence = await createOccurrence();
    const author = { residentId: await createResident() };
    const id = await createComment(occurrence.id, author);
    expect(await deleteComment(id, occurrence.number, author)).toBe("deleted");
    expect(await readComment(id)).toEqual({ body: "Oi", deleted_at: expect.any(Date) });
    const { rows } = await client.query(
      "select status, status_version, status_changed_at from occurrences where id = $1",
      [occurrence.id],
    );
    expect(rows[0]).toEqual({ status: "aberta", status_version: 1, status_changed_at: null });
  });

  test("o funcionário exclui o próprio com a ocorrência Em andamento", async () => {
    const occurrence = await createOccurrence();
    const id = await createComment(occurrence.id, staff);
    await setStatus(occurrence.id, "em_andamento", 1);
    expect(await deleteComment(id, occurrence.number, staff)).toBe("deleted");
  });

  test("ninguém exclui o comentário de outra pessoa", async () => {
    const occurrence = await createOccurrence();
    const author = { residentId: await createResident() };
    const other = { residentId: await createResident("Bia Lima") };
    const fromResident = await createComment(occurrence.id, author);
    const fromStaff = await createComment(occurrence.id, staff);
    for (const [id, person] of [
      [fromResident, other], [fromResident, staff], [fromResident, {}],
      [fromStaff, author], [fromStaff, { staffId: randomUUID() }], [fromStaff, {}],
    ] as const) {
      expect(await deleteComment(id, occurrence.number, person)).toBe("not_found");
    }
    expect((await readComment(fromResident)).deleted_at).toBeNull();
    expect((await readComment(fromStaff)).deleted_at).toBeNull();
  });

  test("comentário ou ocorrência que não correspondem não são encontrados", async () => {
    const occurrence = await createOccurrence();
    const another = await createOccurrence();
    const id = await createComment(occurrence.id, staff);
    expect(await deleteComment(id, another.number, staff)).toBe("not_found");
    expect(await deleteComment(id, "-1", staff)).toBe("not_found");
    expect(await deleteComment("-1", occurrence.number, staff)).toBe("not_found");
    expect((await readComment(id)).deleted_at).toBeNull();
  });

  test.each(["resolvida", "cancelada"])("%s impede a exclusão, e reabrir libera", async (status) => {
    const occurrence = await createOccurrence();
    const id = await createComment(occurrence.id, staff);
    await setStatus(occurrence.id, status, 1);
    expect(await deleteComment(id, occurrence.number, staff)).toBe("closed");
    expect((await readComment(id)).deleted_at).toBeNull();
    await setStatus(occurrence.id, "aberta", 2);
    expect(await deleteComment(id, occurrence.number, staff)).toBe("deleted");
  });

  test("repetir mantém a data original, mesmo depois do encerramento", async () => {
    const occurrence = await createOccurrence();
    const id = await createComment(occurrence.id, staff);
    // now() não avança dentro da transação; uma data antiga revela qualquer nova gravação.
    await client.query("update comments set deleted_at = '2026-01-01T00:00:00Z' where id = $1", [id]);
    expect(await deleteComment(id, occurrence.number, staff)).toBe("deleted");
    await setStatus(occurrence.id, "resolvida", 1);
    expect(await deleteComment(id, occurrence.number, staff)).toBe("deleted");
    expect((await readComment(id)).deleted_at).toEqual(new Date("2026-01-01T00:00:00Z"));
  });
});
