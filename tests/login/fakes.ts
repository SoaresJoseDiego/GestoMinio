/** Banco e cookies em memória, para exercitar a sessão sem depender do Supabase. */

type Row = Record<string, unknown>;
type Operation = "select" | "insert" | "delete" | "update";

const RESIDENT = { id: 1, full_name: "Ana Souza", email: "ana@exemplo.com", is_active: true };

/**
 * Imita o que o PostgREST faz com os filtros usados pelo login: sem um deles, a linha volta.
 * Filtro sobre tabela embutida só descarta a linha principal quando a junção é `!inner`.
 */
export function createFakeDatabase() {
  const tables: Record<string, Row[]> = {
    residents: [{ ...RESIDENT }],
    resident_sessions: [],
    access_attempts: [],
  };
  const touched: string[] = [];
  const state = { isBlocked: false, failOn: null as `${Operation} ${string}` | null };

  function from(table: string) {
    touched.push(table);
    let operation: Operation = "select";
    let columns = "";
    let inserted: Row = {};
    const filters: { column: string; matches: (value: unknown) => boolean }[] = [];

    const findRows = () =>
      (tables[table] ?? []).flatMap((row) => {
        const own = filters.filter(({ column }) => !column.includes("."));
        if (!own.every(({ column, matches }) => matches(row[column]))) return [];
        if (!columns.includes("residents")) return [row];
        const resident = tables.residents.find(({ id }) => id === row.resident_id);
        const isJoined =
          resident !== undefined &&
          filters
            .filter(({ column }) => column.startsWith("residents."))
            .every(({ column, matches }) => matches(resident[column.split(".")[1]]));
        if (!isJoined && columns.includes("!inner")) return [];
        return [{ ...row, residents: isJoined ? resident : null }];
      });

    const run = () => {
      if (state.failOn === `${operation} ${table}`) return { data: null, error: { code: "57014" } };
      if (operation === "insert") {
        (tables[table] ??= []).push(inserted);
        return { data: null, error: null };
      }
      const rows = findRows();
      if (operation === "delete") tables[table] = tables[table].filter((row) => !rows.includes(row));
      return { data: rows, error: null };
    };

    const query = {
      select: (value: string) => ((columns = value), query),
      insert: (row: Row) => ((operation = "insert"), (inserted = row), query),
      update: () => ((operation = "update"), query),
      delete: () => ((operation = "delete"), query),
      eq: (column: string, expected: unknown) => (
        filters.push({ column, matches: (value) => value === expected }), query
      ),
      gt: (column: string, limit: string) => (
        filters.push({ column, matches: (value) => Date.parse(String(value)) > Date.parse(limit) }), query
      ),
      order: () => query,
      range: () => query,
      is: () => query,
      maybeSingle: async () => {
        const { data, error } = run();
        return { data: data?.[0] ?? null, error };
      },
      then: (resolve: (value: unknown) => void) => resolve(run()),
    };
    return query;
  }

  async function rpc(name: string) {
    touched.push(name);
    if (name !== "register_access_attempt") return { data: [], error: null };
    if (state.isBlocked) return { data: null, error: null };
    const id = tables.access_attempts.length + 1;
    tables.access_attempts.push({ id });
    return { data: id, error: null };
  }

  return { client: { from, rpc }, tables, touched, state };
}

export function createCookieJar() {
  const jar = new Map<string, { value: string; options?: Record<string, unknown> }>();
  return {
    jar,
    store: {
      get: (name: string) => jar.get(name),
      getAll: () => [...jar].map(([name, { value }]) => ({ name, value })),
      set: (name: string, value: string, options?: Record<string, unknown>) => {
        jar.set(name, { value, options });
      },
      delete: (name: string) => {
        jar.delete(name);
      },
    },
  };
}
