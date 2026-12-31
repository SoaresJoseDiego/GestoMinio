/** @jest-environment node */
import {
  PERMISSION_DENIED,
  client,
  expectError,
} from "./helpers";

describe("permissões", () => {
  const TABLES = ["residents", "resident_sessions", "access_attempts", "occurrences", "comments"];

  test.each(["anon", "authenticated"])("%s não lê nem grava nada", async (role) => {
    await client.query(`set local role ${role}`);
    for (const table of TABLES) {
      await expectError(PERMISSION_DENIED, `select * from ${table}`);
      await expectError(PERMISSION_DENIED, `delete from ${table}`);
    }
    await expectError(PERMISSION_DENIED, "select * from occurrence_totals()");
    await expectError(PERMISSION_DENIED, "select * from search_residents('', 20, 0)");
    await expectError(PERMISSION_DENIED, "select set_resident_active(1, true)");
    await expectError(PERMISSION_DENIED, "select delete_comment(1, 1001, 1)");
    await expectError(PERMISSION_DENIED, "select register_access_attempt('a', 1, '1 minute')");
    await expectError(PERMISSION_DENIED, "select * from list_expired_pending_photos(10)");
  });

  test("RLS está ligado em todas as tabelas", async () => {
    const { rows } = await client.query(
      "select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and relrowsecurity",
    );
    expect(rows.map((row) => row.relname)).toEqual(expect.arrayContaining(TABLES));
  });

  test("nem o servidor apaga registros ou edita uma ocorrência", async () => {
    for (const table of ["residents", "occurrences", "comments"]) {
      await expectError(PERMISSION_DENIED, `delete from ${table}`);
    }
    await expectError(PERMISSION_DENIED, "update occurrences set title = 'Outro título'");
    await expectError(PERMISSION_DENIED, "update comments set body = 'Outro texto'");
    await expectError(PERMISSION_DENIED, "update comments set resident_id = 1");
    await expectError(PERMISSION_DENIED, "update comments set created_at = now()");
  });
});
