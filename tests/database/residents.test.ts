/** @jest-environment node */
import { randomUUID } from "node:crypto";
import {
  CHECK_VIOLATION,
  INSERT_RESIDENT,
  UNIQUE_VIOLATION,
  client,
  createResident,
  expectError,
} from "./helpers";

describe("moradores", () => {
  test("recusa email repetido e email fora do formato normalizado", async () => {
    await createResident("Ana Souza", "ana@exemplo.com");
    await expectError(UNIQUE_VIOLATION, INSERT_RESIDENT, ["Ana Lima", "ana@exemplo.com", "102"]);
    await expectError(CHECK_VIOLATION, INSERT_RESIDENT, ["Ana Lima", "ANA@exemplo.com", "102"]);
  });

  test("busca sem diferenciar acentos, em ordem alfabética e com total", async () => {
    const mark = randomUUID().slice(0, 8);
    await createResident(`Zélia ${mark}`);
    await createResident(`Álvaro ${mark}`);
    await createResident(`Bruno ${mark}`);
    const all = await client.query("select * from search_residents($1, 2, 0)", [mark.toUpperCase()]);
    expect(all.rows.map((row) => row.full_name)).toEqual([`Álvaro ${mark}`, `Bruno ${mark}`]);
    expect(Number(all.rows[0].total_count)).toBe(3);
    const accent = await client.query("select * from search_residents($1, 20, 0)", [`zelia ${mark}`]);
    expect(accent.rows).toHaveLength(1);
  });

  test("curingas digitados na busca são texto comum", async () => {
    await createResident();
    const { rows } = await client.query("select * from search_residents('%', 20, 0)");
    expect(rows).toHaveLength(0);
  });

  test("desativar encerra as sessões", async () => {
    const id = await createResident();
    await client.query(
      "insert into resident_sessions (resident_id, token_hash, expires_at) values ($1, $2, now() + interval '1 day')",
      [id, "a".repeat(64)],
    );
    await client.query("select set_resident_active($1, false)", [id]);
    const { rows } = await client.query("select 1 from resident_sessions where resident_id = $1", [id]);
    expect(rows).toHaveLength(0);
  });

  test("trocar o email encerra as sessões; mudar outro dado, não", async () => {
    const id = await createResident();
    await client.query(
      "insert into resident_sessions (resident_id, token_hash, expires_at) values ($1, $2, now() + interval '1 day')",
      [id, "b".repeat(64)],
    );
    const countSessions = async () =>
      (await client.query("select 1 from resident_sessions where resident_id = $1", [id])).rowCount;
    await client.query("update residents set tower = 'B', email = email where id = $1", [id]);
    expect(await countSessions()).toBe(1);
    await client.query("update residents set email = $2 where id = $1", [id, `${randomUUID()}@exemplo.com`]);
    expect(await countSessions()).toBe(0);
  });
});

test("limite de tentativas bloqueia, é por chave e libera o que foi devolvido", async () => {
  const attempt = async (key: string) => {
    const { rows } = await client.query("select register_access_attempt($1, 2, '15 minutes') as id", [key]);
    return rows[0].id as string | null;
  };
  const key = randomUUID();
  await attempt(key);
  const second = await attempt(key);
  expect(await attempt(key)).toBeNull();
  expect(await attempt(randomUUID())).not.toBeNull();
  await client.query("delete from access_attempts where id = $1", [second]);
  expect(await attempt(key)).not.toBeNull();
});

test("ao atingir o limite, o bloqueio dura a janela inteira e não afeta outros prazos", async () => {
  const attempt = async (key: string, window: string) => {
    const { rows } = await client.query("select register_access_attempt($1, 2, $2::interval) as id", [key, window]);
    return rows[0].id as string | null;
  };
  const expire = (key: string, remaining: string) =>
    client.query("update access_attempts set expires_at = now() + $2::interval where key_hash = $1", [key, remaining]);
  const [short, long] = [randomUUID(), randomUUID()];
  await attempt(long, "1 hour");
  await attempt(long, "1 hour");

  await attempt(short, "10 minutes");
  await expire(short, "1 second");
  await attempt(short, "10 minutes");
  const { rows } = await client.query(
    "select bool_and(expires_at = now() + interval '10 minutes') as full_block from access_attempts where key_hash = $1",
    [short],
  );
  expect(rows[0].full_block).toBe(true);
  expect(await attempt(short, "10 minutes")).toBeNull();

  await expire(short, "0 seconds");
  expect(await attempt(short, "10 minutes")).not.toBeNull();
  expect(await attempt(long, "1 hour")).toBeNull();
});
