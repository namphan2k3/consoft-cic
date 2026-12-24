import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const ROOT = process.cwd();
const LEGACY_MD5_PREFIX = "legacy-md5$";

function loadEnvLocal() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf-8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function splitSqlValues(tupleText) {
  const values = [];
  let i = 0;
  while (i < tupleText.length) {
    while (i < tupleText.length && /\s/.test(tupleText[i])) i++;
    if (i >= tupleText.length) break;

    if (tupleText[i] === "'") {
      i++;
      let out = "";
      while (i < tupleText.length) {
        const ch = tupleText[i];
        if (ch === "\\" && i + 1 < tupleText.length) {
          const next = tupleText[i + 1];
          out += next === "n" ? "\n" : next === "r" ? "\r" : next === "t" ? "\t" : next;
          i += 2;
          continue;
        }
        if (ch === "'" && tupleText[i + 1] === "'") {
          out += "'";
          i += 2;
          continue;
        }
        if (ch === "'") {
          i++;
          break;
        }
        out += ch;
        i++;
      }
      values.push(out);
    } else {
      let start = i;
      while (i < tupleText.length && tupleText[i] !== ",") i++;
      const token = tupleText.slice(start, i).trim();
      values.push(token.toUpperCase() === "NULL" ? null : token);
    }

    while (i < tupleText.length && /\s/.test(tupleText[i])) i++;
    if (tupleText[i] === ",") i++;
  }
  return values;
}

function parseLegacyUsers(sqlText) {
  const blockMatch = sqlText.match(/INSERT INTO `users`\s*\(([^)]+)\)\s*VALUES\s*([\s\S]*?);/);
  if (!blockMatch) return [];

  const columns = blockMatch[1].split(",").map((c) => c.replace(/[`\s]/g, ""));
  const body = blockMatch[2];
  const rows = [];

  let i = 0;
  while (i < body.length) {
    while (i < body.length && body[i] !== "(") i++;
    if (i >= body.length) break;
    i++;
    let inQuote = false;
    let start = i;
    while (i < body.length) {
      const ch = body[i];
      if (ch === "\\" && inQuote) {
        i += 2;
        continue;
      }
      if (ch === "'") {
        inQuote = !inQuote;
      } else if (ch === ")" && !inQuote) {
        break;
      }
      i++;
    }
    const rawTuple = body.slice(start, i);
    i++;
    const vals = splitSqlValues(rawTuple);
    const obj = {};
    columns.forEach((col, idx) => {
      obj[col] = vals[idx] ?? null;
    });
    rows.push(obj);
  }
  return rows;
}

function mapLegacyRole(tid) {
  const n = Number(tid);
  if (n === 3 || n === 4) return "super_admin";
  if (n === 2) return "editor";
  return "sales";
}

async function main() {
  loadEnvLocal();
  const schema = process.env.SUPABASE_DB_SCHEMA || "consoft_web";
  if (!/^[a-z_][a-z0-9_]*$/.test(schema)) {
    throw new Error(`Invalid SUPABASE_DB_SCHEMA: ${schema}`);
  }
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error("[db:seed:legacy-users] DATABASE_URL is not set.");
  }
  const legacyRoot = process.env.LEGACY_DATA_ROOT || "D:/Workspace/consoft";
  const sqlPath = path.join(legacyRoot, "db", "consoft_db.sql");
  if (!fs.existsSync(sqlPath)) {
    throw new Error(`[db:seed:legacy-users] Legacy SQL dump not found at ${sqlPath}`);
  }

  const sqlText = fs.readFileSync(sqlPath, "utf-8");
  const legacyRows = parseLegacyUsers(sqlText);
  const eligible = legacyRows.filter(
    (r) =>
      String(r.status) === "1" &&
      String(r.username || "").trim().length > 0 &&
      /^[a-f0-9]{32}$/i.test(String(r.password || "").trim()),
  );

  console.log(`[db:seed:legacy-users] Found ${eligible.length} active legacy user(s) in SQL dump.`);

  const isLocal = /@(?:127\.0\.0\.1|localhost)(?::|\/|$)/i.test(databaseUrl);
  const client = new pg.Client({
    connectionString: databaseUrl,
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
  });
  await client.connect();

  try {
    await client.query("BEGIN");
    for (const r of eligible) {
      const legacyId = String(r.id).trim();
      const username = String(r.username).trim().toLowerCase();
      const email = String(r.email || "").trim().toLowerCase();
      const fullName = String(r.fullname || username).trim();
      const role = mapLegacyRole(r.tid);
      const legacyHash = `${LEGACY_MD5_PREFIX}${String(r.password).trim().toLowerCase()}`;

      const existing = await client.query(
        `SELECT id, password_hash FROM "${schema}"."admin_users" WHERE LOWER(username) = LOWER($1) LIMIT 1`,
        [username],
      );

      if (existing.rows.length === 0) {
        await client.query(
          `INSERT INTO "${schema}"."admin_users" (id, username, email, full_name, password_hash, role, is_active)
           VALUES ($1, $2, $3, $4, $5, $6, true)`,
          [`adm-legacy-${legacyId}`, username, email, fullName, legacyHash, role],
        );
      } else {
        // Idempotent & upgrade-safe: NEVER overwrite password_hash if already upgraded to scrypt$
        await client.query(
          `UPDATE "${schema}"."admin_users"
           SET email = $2, full_name = $3, role = $4, updated_at = now()
           WHERE id = $1`,
          [existing.rows[0].id, email, fullName, role],
        );
      }
    }
    await client.query("COMMIT");

    const summary = await client.query(
      `SELECT id, username, email, full_name, role, is_active,
              CASE
                WHEN password_hash LIKE 'scrypt$%' THEN 'scrypt'
                WHEN password_hash LIKE 'legacy-md5$%' THEN 'legacy-md5'
                ELSE 'other'
              END AS hash_type
       FROM "${schema}"."admin_users"
       ORDER BY created_at ASC`,
    );
    console.log(`[db:seed:legacy-users] Current ${schema}.admin_users (${summary.rows.length} accounts):`);
    console.table(summary.rows);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
