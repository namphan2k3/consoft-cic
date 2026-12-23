import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const ROOT = process.cwd();
const MOCK_DIR = path.join(ROOT, "src", "mocks", "data");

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

function readJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(MOCK_DIR, filename), "utf-8"));
}

async function main() {
  loadEnvLocal();
  const schema = process.env.SUPABASE_DB_SCHEMA || "consoft_web";
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error(
      "[db:verify:parity] DATABASE_URL is not set. Add it to .env.local first.",
    );
  }

  const prods = readJson("products.json");
  const prodIds = new Set(prods.map((p) => String(p.id)));
  const validFeatures = readJson("product-features.json").filter((f) =>
    prodIds.has(String(f.productId)),
  );

  const expected = [
    { table: "categories", count: readJson("categories.json").length },
    { table: "products", count: prods.length },
    { table: "product_features", count: validFeatures.length },
    { table: "article_categories", count: readJson("article-categories.json").length },
    { table: "articles", count: readJson("articles.json").length },
    { table: "pages", count: readJson("pages.json").length },
    { table: "banners", count: readJson("banners.json").length },
    { table: "partners", count: readJson("partners.json").length },
    { table: "supports", count: readJson("supports.json").length },
    { table: "site_settings", count: 1 },
    { table: "leads", count: readJson("leads.json").length },
    { table: "redirects", count: readJson("redirects.json").length },
  ];

  const isLocal = /@(?:127\.0\.0\.1|localhost)(?::|\/|$)/i.test(databaseUrl);
  const client = new pg.Client({
    connectionString: databaseUrl,
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
  });
  await client.connect();
  let mismatches = 0;
  try {
    console.log(`[db:verify:parity] Comparing mock JSON vs schema "${schema}":`);
    for (const row of expected) {
      const res = await client.query(`SELECT COUNT(*)::int AS cnt FROM "${schema}"."${row.table}"`);
      const actual = Number(res.rows[0]?.cnt ?? 0);
      const ok = actual === row.count;
      if (!ok) mismatches++;
      console.log(
        `  ${ok ? "OK  " : "DIFF"} ${row.table.padEnd(20)} mock=${String(row.count).padStart(5)} db=${String(actual).padStart(5)}`,
      );
    }
  } finally {
    await client.end();
  }

  if (mismatches > 0) {
    console.error(`[db:verify:parity] FAILED with ${mismatches} mismatch(es).`);
    process.exit(1);
  }
  console.log("[db:verify:parity] PASSED — 100% row count parity.");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
