/** @jest-environment node */
import {
  client,
  createOccurrence,
  setStatus,
} from "./helpers";

describe("totais", () => {
  const totals = async (now: string) => {
    const { rows } = await client.query("select * from occurrence_totals($1)", [now]);
    return [rows[0].total, rows[0].in_progress, rows[0].resolved_this_month].map(Number);
  };

  test("3 abertas, 2 em andamento, 4 resolvidas e 1 cancelada somam 10, 5 e 4", async () => {
    const now = new Date().toISOString();
    const before = await totals(now);
    const statuses = ["em_andamento", "em_andamento", "resolvida", "resolvida", "resolvida", "resolvida", "cancelada"];
    for (let index = 0; index < 10; index += 1) {
      const { id } = await createOccurrence();
      if (statuses[index]) await setStatus(id, statuses[index], 1);
    }
    const after = await totals(now);
    expect(after.map((value, index) => value - before[index])).toEqual([10, 5, 4]);
  });

  test("a virada do mês segue o horário de Brasília", async () => {
    const lastMinute = "2031-02-01T02:59:00Z"; // 31/01, 23:59 em Brasília
    const { id } = await createOccurrence();
    await setStatus(id, "resolvida", 1);
    await client.query("reset role");
    await client.query("alter table occurrences disable trigger occurrences_track_status");
    await client.query("update occurrences set status_changed_at = $2 where id = $1", [id, lastMinute]);
    expect((await totals("2031-01-31T12:00:00Z"))[2]).toBe(1);
    expect((await totals("2031-02-01T02:59:30Z"))[2]).toBe(1);
    expect((await totals("2031-02-01T03:00:00Z"))[2]).toBe(0);
  });
});
