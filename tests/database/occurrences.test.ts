/** @jest-environment node */
import { randomUUID } from "node:crypto";
import {
  CHECK_VIOLATION,
  INSERT_OCCURRENCE,
  NOT_NULL_VIOLATION,
  STAFF_ID,
  UNIQUE_VIOLATION,
  client,
  createOccurrence,
  expectError,
  setStatus,
} from "./helpers";

describe("ocorrências e comentários", () => {
  test("começa Aberta, com código sequencial a partir de 1001", async () => {
    const first = await createOccurrence();
    const second = await createOccurrence();
    expect(first).toMatchObject({ status: "aberta", status_version: 1 });
    expect(Number(first.number)).toBeGreaterThanOrEqual(1001);
    expect(Number(second.number)).toBeGreaterThan(Number(first.number));
  });

  test("não aceita status inicial, código ou categoria escolhidos por fora", async () => {
    const id = randomUUID();
    await expectError(CHECK_VIOLATION, INSERT_OCCURRENCE, ["elevador", "staff", null, STAFF_ID, id]);
    await expectError("428C9", `insert into occurrences
      (number, title, description, category, location, author_type, staff_id, submission_id)
      values (1, 'Vazamento', 'Vazamento no teto', 'limpeza', 'Garagem', 'staff', $1, $2)`, [STAFF_ID, id]);
  });

  test("recusa ocorrência sem autor e envio repetido", async () => {
    const id = randomUUID();
    await expectError(NOT_NULL_VIOLATION, INSERT_OCCURRENCE, ["limpeza", null, null, null, id]);
    await expectError(CHECK_VIOLATION, INSERT_OCCURRENCE, ["limpeza", "resident", null, null, id]);
    await expectError(CHECK_VIOLATION, INSERT_OCCURRENCE, ["limpeza", "staff", null, null, id]);
    await createOccurrence(id);
    await expectError(UNIQUE_VIOLATION, INSERT_OCCURRENCE, ["limpeza", "staff", null, STAFF_ID, id]);
  });

  test("recusa comentário sem ocorrência, sem autor ou em branco", async () => {
    const { id } = await createOccurrence();
    const sql =
      "insert into comments (occurrence_id, body, author_type, staff_id, submission_id) values ($1, $2, $3, $4, $5)";
    await expectError(NOT_NULL_VIOLATION, sql, [null, "Oi", "staff", STAFF_ID, randomUUID()]);
    await expectError("23503", sql, [-1, "Oi", "staff", STAFF_ID, randomUUID()]);
    await expectError(CHECK_VIOLATION, sql, [id, "Oi", "staff", null, randomUUID()]);
    await expectError(CHECK_VIOLATION, sql, [id, "   ", "staff", STAFF_ID, randomUUID()]);
  });

  test("mudança de status exige a versão atual e um valor diferente", async () => {
    const { id } = await createOccurrence();
    const changed = await setStatus(id, "em_andamento", 1);
    expect(changed.rows[0]).toMatchObject({ status: "em_andamento", status_version: 2 });
    expect(changed.rows[0].status_changed_at).not.toBeNull();
    expect((await setStatus(id, "resolvida", 1)).rowCount).toBe(0);
    await expectError(CHECK_VIOLATION, "update occurrences set status = 'em_andamento' where id = $1", [id]);
    await expectError(CHECK_VIOLATION, "update occurrences set status = 'arquivada' where id = $1", [id]);
  });

  test("apagar a conta do funcionário preserva a ocorrência", async () => {
    const { id } = await createOccurrence();
    await client.query("reset role");
    await client.query("delete from auth.users where id = $1", [STAFF_ID]);
    const { rows } = await client.query("select author_type, staff_id from occurrences where id = $1", [id]);
    expect(rows[0]).toEqual({ author_type: "staff", staff_id: null });
  });
});
