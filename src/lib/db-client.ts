import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Pool } from "pg";
import { env } from "@/lib/env";

export type DbRow = Record<string, unknown>;
export type DbWhereValue = string | number | boolean | null;

export interface SelectOptions {
  columns?: string[];
  stripJsonKeys?: Record<string, string[]>;
  where?: Record<string, DbWhereValue>;
  orderBy?: Array<{ column: string; ascending?: boolean }>;
  limit?: number;
}

export interface DbAdapter {
  selectAll(table: string, options?: SelectOptions): Promise<DbRow[]>;
  selectOne(table: string, where: Record<string, DbWhereValue>): Promise<DbRow | null>;
  insertOne(table: string, values: DbRow): Promise<DbRow>;
  upsertOne(table: string, values: DbRow, conflictColumn: string): Promise<DbRow>;
  updateOne(table: string, where: Record<string, DbWhereValue>, values: DbRow): Promise<DbRow | null>;
  deleteOne(table: string, where: Record<string, DbWhereValue>): Promise<boolean>;
  count(table: string, where?: Record<string, DbWhereValue>): Promise<number>;
}

const IDENTIFIER_REGEX = /^[a-z_][a-z0-9_]*$/;
const JSON_KEY_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

function assertIdentifier(value: string, label: string): string {
  if (!IDENTIFIER_REGEX.test(value)) {
    throw new Error(`[consoft-web db] Invalid ${label} identifier: "${value}"`);
  }
  return value;
}

function assertJsonKey(value: string): string {
  if (!JSON_KEY_REGEX.test(value)) {
    throw new Error(`[consoft-web db] Invalid JSON key identifier: "${value}"`);
  }
  return value;
}

function buildSelectClause(
  columns?: string[],
  stripJsonKeys?: Record<string, string[]>,
): string {
  if (!columns || columns.length === 0) return "*";
  return columns
    .map((col) => {
      const safeCol = assertIdentifier(col, "column");
      const keysToStrip = stripJsonKeys?.[safeCol];
      if (!keysToStrip || keysToStrip.length === 0) {
        return `"${safeCol}"`;
      }
      const minusExpr = keysToStrip
        .map((k) => `'${assertJsonKey(k)}'`)
        .join(" - ");
      return `("${safeCol}" - ${minusExpr}) AS "${safeCol}"`;
    })
    .join(", ");
}

function applyStripJsonKeysInMemory(
  rows: DbRow[],
  stripJsonKeys?: Record<string, string[]>,
): DbRow[] {
  if (!stripJsonKeys || Object.keys(stripJsonKeys).length === 0) return rows;
  return rows.map((row) => {
    let next: DbRow | null = null;
    for (const [col, keys] of Object.entries(stripJsonKeys)) {
      const val = row[col];
      if (!val || typeof val !== "object" || Array.isArray(val)) continue;
      if (!next) next = { ...row };
      const cloned = { ...(val as Record<string, unknown>) };
      for (const k of keys) {
        delete cloned[assertJsonKey(k)];
      }
      next[col] = cloned;
    }
    return next ?? row;
  });
}

function getSchema(): string {
  return assertIdentifier(env.SUPABASE_DB_SCHEMA || "consoft_web", "schema");
}

function buildWhereClause(
  where: Record<string, DbWhereValue> | undefined,
  params: unknown[],
): string {
  if (!where) return "";
  const clauses: string[] = [];
  for (const [col, val] of Object.entries(where)) {
    const safeCol = assertIdentifier(col, "column");
    if (val === null) {
      clauses.push(`"${safeCol}" IS NULL`);
    } else {
      params.push(val);
      clauses.push(`"${safeCol}" = $${params.length}`);
    }
  }
  return clauses.length > 0 ? ` WHERE ${clauses.join(" AND ")}` : "";
}

function buildOrderClause(
  orderBy: Array<{ column: string; ascending?: boolean }> | undefined,
): string {
  if (!orderBy || orderBy.length === 0) return "";
  const parts = orderBy.map((o) => {
    const safeCol = assertIdentifier(o.column, "column");
    return `"${safeCol}" ${o.ascending === false ? "DESC" : "ASC"}`;
  });
  return ` ORDER BY ${parts.join(", ")}`;
}

const globalForDb = globalThis as typeof globalThis & {
  __consoftPgPool?: Pool;
  __consoftPgUrl?: string;
  __consoftSupabase?: SupabaseClient;
};

let testAdapterOverride: DbAdapter | null = null;

function isLocalDatabaseUrl(databaseUrl: string): boolean {
  return /@(?:127\.0\.0\.1|localhost)(?::|\/|$)/i.test(databaseUrl);
}

function createPgAdapter(databaseUrl: string): DbAdapter {
  if (!globalForDb.__consoftPgPool || globalForDb.__consoftPgUrl !== databaseUrl) {
    if (globalForDb.__consoftPgPool) {
      void globalForDb.__consoftPgPool.end().catch(() => {});
    }
    globalForDb.__consoftPgPool = new Pool({
      connectionString: databaseUrl,
      ssl: isLocalDatabaseUrl(databaseUrl) ? undefined : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 10_000,
    });
    globalForDb.__consoftPgUrl = databaseUrl;
  }
  const pool = globalForDb.__consoftPgPool;
  const schema = getSchema();

  return {
    async selectAll(table, options) {
      const safeTable = assertIdentifier(table, "table");
      const selectClause = buildSelectClause(options?.columns, options?.stripJsonKeys);
      const params: unknown[] = [];
      let sql = `SELECT ${selectClause} FROM "${schema}"."${safeTable}"`;
      sql += buildWhereClause(options?.where, params);
      sql += buildOrderClause(options?.orderBy);
      if (options?.limit && options.limit > 0) {
        params.push(Math.floor(options.limit));
        sql += ` LIMIT $${params.length}`;
      }
      const res = await pool.query<DbRow>(sql, params);
      return res.rows;
    },

    async selectOne(table, where) {
      const rows = await this.selectAll(table, { where, limit: 1 });
      return rows[0] ?? null;
    },

    async insertOne(table, values) {
      const safeTable = assertIdentifier(table, "table");
      const cols = Object.keys(values).map((c) => assertIdentifier(c, "column"));
      const params = cols.map((c) => values[c]);
      const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");
      const colList = cols.map((c) => `"${c}"`).join(", ");
      const sql = `INSERT INTO "${schema}"."${safeTable}" (${colList}) VALUES (${placeholders}) RETURNING *`;
      const res = await pool.query<DbRow>(sql, params);
      if (!res.rows[0]) {
        throw new Error(`[consoft-web db] Insert into "${schema}"."${safeTable}" returned no row.`);
      }
      return res.rows[0];
    },

    async upsertOne(table, values, conflictColumn) {
      const safeTable = assertIdentifier(table, "table");
      const safeConflict = assertIdentifier(conflictColumn, "column");
      const cols = Object.keys(values).map((c) => assertIdentifier(c, "column"));
      const params = cols.map((c) => values[c]);
      const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");
      const colList = cols.map((c) => `"${c}"`).join(", ");
      const updates = cols
        .filter((c) => c !== safeConflict)
        .map((c) => `"${c}" = EXCLUDED."${c}"`)
        .join(", ");
      const sql = updates
        ? `INSERT INTO "${schema}"."${safeTable}" (${colList}) VALUES (${placeholders}) ON CONFLICT ("${safeConflict}") DO UPDATE SET ${updates} RETURNING *`
        : `INSERT INTO "${schema}"."${safeTable}" (${colList}) VALUES (${placeholders}) ON CONFLICT ("${safeConflict}") DO NOTHING RETURNING *`;
      const res = await pool.query<DbRow>(sql, params);
      if (!res.rows[0]) {
        const existing = await this.selectOne(table, {
          [safeConflict]: values[safeConflict] as DbWhereValue,
        });
        if (!existing) {
          throw new Error(`[consoft-web db] Upsert into "${schema}"."${safeTable}" returned no row.`);
        }
        return existing;
      }
      return res.rows[0];
    },

    async updateOne(table, where, values) {
      const safeTable = assertIdentifier(table, "table");
      const updateCols = Object.keys(values).map((c) => assertIdentifier(c, "column"));
      if (updateCols.length === 0) {
        return this.selectOne(table, where);
      }
      const params: unknown[] = updateCols.map((c) => values[c]);
      const setClause = updateCols.map((c, i) => `"${c}" = $${i + 1}`).join(", ");
      const whereClause = buildWhereClause(where, params);
      if (!whereClause) {
        throw new Error(`[consoft-web db] updateOne on "${safeTable}" requires a WHERE clause.`);
      }
      const sql = `UPDATE "${schema}"."${safeTable}" SET ${setClause}${whereClause} RETURNING *`;
      const res = await pool.query<DbRow>(sql, params);
      return res.rows[0] ?? null;
    },

    async deleteOne(table, where) {
      const safeTable = assertIdentifier(table, "table");
      const params: unknown[] = [];
      const whereClause = buildWhereClause(where, params);
      if (!whereClause) {
        throw new Error(`[consoft-web db] deleteOne on "${safeTable}" requires a WHERE clause.`);
      }
      const sql = `DELETE FROM "${schema}"."${safeTable}"${whereClause}`;
      const res = await pool.query(sql, params);
      return (res.rowCount ?? 0) > 0;
    },

    async count(table, where) {
      const safeTable = assertIdentifier(table, "table");
      const params: unknown[] = [];
      const whereClause = buildWhereClause(where, params);
      const sql = `SELECT COUNT(*)::int AS cnt FROM "${schema}"."${safeTable}"${whereClause}`;
      const res = await pool.query<{ cnt: number }>(sql, params);
      return Number(res.rows[0]?.cnt ?? 0);
    },
  };
}

function createSupabaseAdapter(url: string, serviceRoleKey: string): DbAdapter {
  if (!globalForDb.__consoftSupabase) {
    globalForDb.__consoftSupabase = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  const client = globalForDb.__consoftSupabase;
  const schema = getSchema();

  return {
    async selectAll(table, options) {
      const safeTable = assertIdentifier(table, "table");
      const selectCols =
        options?.columns && options.columns.length > 0
          ? options.columns.map((c) => assertIdentifier(c, "column")).join(",")
          : "*";
      let query = client.schema(schema).from(safeTable).select(selectCols);
      if (options?.where) {
        for (const [col, val] of Object.entries(options.where)) {
          const safeCol = assertIdentifier(col, "column");
          query = val === null ? query.is(safeCol, null) : query.eq(safeCol, val);
        }
      }
      if (options?.orderBy) {
        for (const o of options.orderBy) {
          query = query.order(assertIdentifier(o.column, "column"), {
            ascending: o.ascending !== false,
          });
        }
      }
      if (options?.limit && options.limit > 0) {
        query = query.limit(Math.floor(options.limit));
      }
      const { data, error } = await query;
      if (error) {
        throw new Error(`[consoft-web supabase] ${safeTable}: ${error.message}`);
      }
      return applyStripJsonKeysInMemory(
        (data ?? []) as unknown as DbRow[],
        options?.stripJsonKeys,
      );
    },

    async selectOne(table, where) {
      const rows = await this.selectAll(table, { where, limit: 1 });
      return rows[0] ?? null;
    },

    async insertOne(table, values) {
      const safeTable = assertIdentifier(table, "table");
      const { data, error } = await client
        .schema(schema)
        .from(safeTable)
        .insert(values)
        .select("*")
        .single();
      if (error || !data) {
        throw new Error(`[consoft-web supabase] insert ${safeTable}: ${error?.message ?? "No row"}`);
      }
      return data as DbRow;
    },

    async upsertOne(table, values, conflictColumn) {
      const safeTable = assertIdentifier(table, "table");
      const safeConflict = assertIdentifier(conflictColumn, "column");
      const { data, error } = await client
        .schema(schema)
        .from(safeTable)
        .upsert(values, { onConflict: safeConflict })
        .select("*")
        .single();
      if (error || !data) {
        throw new Error(`[consoft-web supabase] upsert ${safeTable}: ${error?.message ?? "No row"}`);
      }
      return data as DbRow;
    },

    async updateOne(table, where, values) {
      const safeTable = assertIdentifier(table, "table");
      if (Object.keys(where).length === 0) {
        throw new Error(`[consoft-web supabase] updateOne on "${safeTable}" requires a WHERE clause.`);
      }
      let query = client.schema(schema).from(safeTable).update(values);
      for (const [col, val] of Object.entries(where)) {
        const safeCol = assertIdentifier(col, "column");
        query = val === null ? query.is(safeCol, null) : query.eq(safeCol, val);
      }
      const { data, error } = await query.select("*").maybeSingle();
      if (error) {
        throw new Error(`[consoft-web supabase] update ${safeTable}: ${error.message}`);
      }
      return (data as DbRow | null) ?? null;
    },

    async deleteOne(table, where) {
      const safeTable = assertIdentifier(table, "table");
      if (Object.keys(where).length === 0) {
        throw new Error(`[consoft-web supabase] deleteOne on "${safeTable}" requires a WHERE clause.`);
      }
      let query = client.schema(schema).from(safeTable).delete({ count: "exact" });
      for (const [col, val] of Object.entries(where)) {
        const safeCol = assertIdentifier(col, "column");
        query = val === null ? query.is(safeCol, null) : query.eq(safeCol, val);
      }
      const { error, count } = await query;
      if (error) {
        throw new Error(`[consoft-web supabase] delete ${safeTable}: ${error.message}`);
      }
      return (count ?? 0) > 0;
    },

    async count(table, where) {
      const safeTable = assertIdentifier(table, "table");
      let query = client.schema(schema).from(safeTable).select("*", { count: "exact", head: true });
      if (where) {
        for (const [col, val] of Object.entries(where)) {
          const safeCol = assertIdentifier(col, "column");
          query = val === null ? query.is(safeCol, null) : query.eq(safeCol, val);
        }
      }
      const { error, count } = await query;
      if (error) {
        throw new Error(`[consoft-web supabase] count ${safeTable}: ${error.message}`);
      }
      return count ?? 0;
    },
  };
}

export function setDbAdapterForTest(adapter: DbAdapter | null): void {
  testAdapterOverride = adapter;
}

export function getDbAdapter(): DbAdapter {
  if (testAdapterOverride) {
    return testAdapterOverride;
  }
  if (env.DATABASE_URL && env.DATABASE_URL.trim().length > 0) {
    return createPgAdapter(env.DATABASE_URL.trim());
  }
  if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
    return createSupabaseAdapter(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
  }
  throw new Error(
    "[consoft-web db] Missing database credentials. Set DATABASE_URL (PostgreSQL) or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.local.",
  );
}
