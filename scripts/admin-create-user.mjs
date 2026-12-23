import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const ROOT = process.cwd();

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

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return "";
  return String(process.argv[idx + 1] ?? "").trim();
}

async function hashScrypt(plain) {
  const salt = crypto.randomBytes(16);
  const derived = await new Promise((resolve, reject) => {
    crypto.scrypt(plain, salt, 64, { N: 16384, r: 8, p: 1 }, (err, buf) => {
      if (err) reject(err);
      else resolve(buf);
    });
  });
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

async function main() {
  loadEnvLocal();
  const email = (getArg("--email") || process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const fullName = getArg("--name") || process.env.ADMIN_NAME || "Quản trị viên CIC";
  const role = getArg("--role") || process.env.ADMIN_ROLE || "super_admin";
  const password = getArg("--password") || process.env.ADMIN_PASSWORD || "";

  if (!email || !email.includes("@")) {
    throw new Error("Thiếu email hợp lệ. Dùng: --email admin@cic.com.vn --name \"Tên\" --role super_admin --password \"...\"");
  }
  if (!["sales", "editor", "super_admin"].includes(role)) {
    throw new Error("Vai trò không hợp lệ (chọn: sales | editor | super_admin).");
  }
  if (password.length < 8) {
    throw new Error("Mật khẩu phải có tối thiểu 8 ký tự (truyền qua --password hoặc biến môi trường ADMIN_PASSWORD).");
  }

  const schema = process.env.SUPABASE_DB_SCHEMA || "consoft_web";
  if (!/^[a-z_][a-z0-9_]*$/.test(schema)) {
    throw new Error(`Invalid SUPABASE_DB_SCHEMA: ${schema}`);
  }
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error("DATABASE_URL chưa được cấu hình trong .env.local.");
  }

  const passwordHash = await hashScrypt(password);
  const isLocal = /@(?:127\.0\.0\.1|localhost)(?::|\/|$)/i.test(databaseUrl);
  const client = new pg.Client({
    connectionString: databaseUrl,
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
  });
  await client.connect();
  try {
    const id = `adm-${crypto.randomUUID()}`;
    const res = await client.query(
      `INSERT INTO "${schema}"."admin_users" (id, email, full_name, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       ON CONFLICT (email) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         password_hash = EXCLUDED.password_hash,
         role = EXCLUDED.role,
         is_active = true
       RETURNING id, email, full_name, role, is_active`,
      [id, email, fullName, passwordHash, role],
    );
    console.log("[admin:create-user] OK:", res.rows[0]);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
