/**
 * Conexão e dados comuns aos testes de banco.
 * Cada teste roda em uma transação desfeita ao final. Exige SUPABASE_DB_URL.
 */
import { randomUUID } from "node:crypto";
import { Client } from "pg";

const connectionString = process.env.SUPABASE_DB_URL;
if (!connectionString) {
  throw new Error("Defina SUPABASE_DB_URL para rodar os testes de banco.");
}

/** A distância até o Supabase deixa cada consulta lenta. */
jest.setTimeout(30_000);

export const client = new Client({ connectionString });
export const STAFF_ID = randomUUID();

beforeAll(() => client.connect());
afterAll(() => client.end());
beforeEach(async () => {
  await client.query("begin");
  await client.query("insert into auth.users (id) values ($1)", [STAFF_ID]);
  await client.query("set local role service_role");
});
afterEach(() => client.query("rollback"));

/** Espera um erro sem perder a transação. */
export async function expectError(code: string, sql: string, params: unknown[] = []) {
  await client.query("savepoint attempt");
  await expect(client.query(sql, params)).rejects.toMatchObject({ code });
  await client.query("rollback to savepoint attempt");
}

export const CHECK_VIOLATION = "23514";
export const UNIQUE_VIOLATION = "23505";
export const NOT_NULL_VIOLATION = "23502";
export const PERMISSION_DENIED = "42501";

export const INSERT_RESIDENT =
  "insert into residents (full_name, email, tower, apartment, phone) values ($1, $2, 'A', $3, '11999998888') returning id";

export async function createResident(name = "Ana Souza", email = `${randomUUID()}@exemplo.com`, apartment = "101") {
  const { rows } = await client.query(INSERT_RESIDENT, [name, email, apartment]);
  return rows[0].id as string;
}

export const INSERT_OCCURRENCE = `insert into occurrences
  (title, description, category, location, author_type, resident_id, staff_id, submission_id)
  values ('Vazamento', 'Vazamento no teto', $1, 'Garagem', $2, $3, $4, $5)
  returning id, number, status, status_version`;

export async function createOccurrence(submissionId = randomUUID()) {
  const { rows } = await client.query(INSERT_OCCURRENCE, [
    "limpeza", "staff", null, STAFF_ID, submissionId,
  ]);
  return rows[0] as { id: string; number: string; status: string; status_version: number };
}

export const setStatus = (id: string, status: string, version: number) =>
  client.query("update occurrences set status = $2 where id = $1 and status_version = $3 returning *", [
    id, status, version,
  ]);
