import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const ROOT = process.cwd();
const MOCK_DIR = path.join(ROOT, "src", "mocks", "data");
const DO_UPLOAD = process.argv.includes("--upload");

const SKIP_EXTS = new Set([".exe", ".zip", ".rar", ".7z", ".msi", ".dmg", ".php", ".asp"]);
const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".bmp": "image/bmp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
};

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

function normalizeUploadRel(raw, outSet) {
  let rel = raw.replace(/\\+$/, "").replace(/&amp;/gi, "&");
  try {
    rel = decodeURIComponent(rel);
  } catch {
    // keep raw relative path
  }
  rel = rel.replace(/^\/+/, "").trim();
  if (!rel || rel.includes("..") || rel.includes("\\")) return;
  outSet.add(rel);
}

function collectUploadRefs(value, outSet, stats) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("/uploads/")) {
      const clean = trimmed.split(/[?#]/)[0].slice("/uploads/".length);
      normalizeUploadRel(clean, outSet);
      return;
    }
    // Inside HTML/text, capture full quoted src/href values so spaces and parentheses in filenames stay intact.
    const attrRegex = /(?:src|href)\s*=\s*["']([^"']*?\/uploads\/[^"']+)["']/gi;
    let m;
    while ((m = attrRegex.exec(value)) !== null) {
      const fullUrl = m[1].trim();
      if (/^https?:\/\//i.test(fullUrl) && !/consoft\.vn/i.test(fullUrl)) {
        stats.externalIgnored++;
        continue;
      }
      const idx = fullUrl.toLowerCase().indexOf("/uploads/");
      if (idx === -1) continue;
      const rel = fullUrl.slice(idx + "/uploads/".length).split(/[?#]/)[0];
      normalizeUploadRel(rel, outSet);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectUploadRefs(item, outSet, stats);
    return;
  }
  if (value && typeof value === "object") {
    for (const v of Object.values(value)) collectUploadRefs(v, outSet, stats);
  }
}

async function main() {
  loadEnvLocal();
  const legacyRoot = process.env.LEGACY_DATA_ROOT || "D:/Workspace/consoft";
  const legacyUploadsDir = path.resolve(legacyRoot, "httpdocs", "uploads");
  const bundledUploadsDir = path.resolve(ROOT, "public", "uploads");
  const uploadsDir = fs.existsSync(legacyUploadsDir) ? legacyUploadsDir : bundledUploadsDir;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "consoft-media";
  const schema = process.env.SUPABASE_DB_SCHEMA || "consoft_web";

  const refs = new Set();
  const stats = { externalIgnored: 0 };
  for (const file of fs.readdirSync(MOCK_DIR).filter((f) => f.endsWith(".json"))) {
    const parsed = JSON.parse(fs.readFileSync(path.join(MOCK_DIR, file), "utf-8"));
    collectUploadRefs(parsed, refs, stats);
  }

  const found = [];
  const missing = [];
  const skippedInstallers = [];
  let totalBytes = 0;

  for (const rel of [...refs].sort()) {
    const ext = path.extname(rel).toLowerCase();
    if (SKIP_EXTS.has(ext)) {
      skippedInstallers.push(rel);
      continue;
    }
    const full = path.resolve(uploadsDir, ...rel.split("/"));
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      const size = fs.statSync(full).size;
      totalBytes += size;
      found.push({ rel, full, size, ext });
    } else {
      missing.push(rel);
    }
  }

  console.log(`[media:audit] Uploads root       : ${uploadsDir}`);
  console.log(`[media:audit] Local refs scanned : ${refs.size} (ignored ${stats.externalIgnored} external vendor /uploads/ refs)`);
  console.log(`[media:audit] Existing media     : ${found.length} files (${(totalBytes / 1024 / 1024).toFixed(2)} MB)`);
  console.log(`[media:audit] Skipped installers : ${skippedInstallers.length}`);
  console.log(`[media:audit] Missing files      : ${missing.length}`);
  if (missing.length > 0) {
    console.log("[media:audit] Sample missing (up to 15):");
    for (const m of missing.slice(0, 15)) {
      console.log(`  - /uploads/${m}`);
    }
  }

  if (!DO_UPLOAD) {
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !serviceKey) {
    throw new Error(
      "[media:sync] SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for --upload.",
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const dbUrl = process.env.DATABASE_URL?.trim();
  const isLocal = dbUrl ? /@(?:127\.0\.0\.1|localhost)(?::|\/|$)/i.test(dbUrl) : true;
  const pgClient = dbUrl
    ? new pg.Client({
        connectionString: dbUrl,
        ssl: isLocal ? undefined : { rejectUnauthorized: false },
      })
    : null;
  if (pgClient) await pgClient.connect();

  try {
    let uploaded = 0;
    for (const item of found) {
      const buffer = fs.readFileSync(item.full);
      const mime = MIME_BY_EXT[item.ext] ?? "application/octet-stream";
      const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
      const { error } = await supabase.storage.from(bucket).upload(item.rel, buffer, {
        contentType: mime,
        upsert: true,
      });
      if (error) {
        console.error(`[media:sync] FAIL ${item.rel}: ${error.message}`);
        continue;
      }
      if (pgClient) {
        await pgClient.query(
          `INSERT INTO "${schema}"."media_assets" (id, object_path, legacy_path, bucket, mime_type, size_bytes, sha256, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 'published')
           ON CONFLICT (object_path) DO UPDATE SET size_bytes = EXCLUDED.size_bytes, sha256 = EXCLUDED.sha256, mime_type = EXCLUDED.mime_type`,
          [
            `media-${sha256.slice(0, 16)}`,
            item.rel,
            `/uploads/${item.rel}`,
            bucket,
            mime,
            item.size,
            sha256,
          ],
        );
      }
      uploaded++;
    }
    console.log(`[media:sync] Uploaded ${uploaded}/${found.length} files to bucket "${bucket}".`);
  } finally {
    if (pgClient) await pgClient.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
