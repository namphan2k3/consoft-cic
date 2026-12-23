import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { getMediaRepo, resolveDataSource } from "@/lib/repo-factory";
import { toVietnameseSlug } from "@/lib/slug";
import type { LegacyMediaItem, MediaAsset } from "./schema";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_UPLOAD_MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
};
const LEGACY_SCAN_FOLDERS = ["products", "heroban", "banner", "partners"];
const LEGACY_IMG_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

function hasValidMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 4) return false;
  if (ext === ".jpg" || ext === ".jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === ".png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === ".gif") {
    return buf.subarray(0, 4).toString("ascii") === "GIF8";
  }
  if (ext === ".webp") {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === ".pdf") {
    return buf.subarray(0, 4).toString("ascii") === "%PDF";
  }
  return false;
}

export function validateUploadBuffer(
  originalName: string,
  buffer: Buffer,
): { ok: true; ext: string; mimeType: string; safeName: string } | { ok: false; error: string } {
  if (!buffer || buffer.length === 0) {
    return { ok: false, error: "Tệp tải lên đang trống." };
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "Kích thước tệp vượt quá giới hạn 5 MB." };
  }
  const ext = path.extname(originalName).toLowerCase();
  const mimeType = ALLOWED_UPLOAD_MIME_BY_EXT[ext];
  if (!mimeType) {
    return {
      ok: false,
      error: "Chỉ chấp nhận ảnh JPG, PNG, WebP, GIF hoặc tệp PDF (không hỗ trợ SVG/tệp thực thi).",
    };
  }
  if (!hasValidMagicBytes(buffer, ext)) {
    return {
      ok: false,
      error: "Nội dung tệp không khớp với định dạng khai báo. Vui lòng kiểm tra lại tệp.",
    };
  }
  const base = path.basename(originalName, ext);
  const slugBase = toVietnameseSlug(base).slice(0, 50) || "tep";
  const safeName = `${Date.now()}-${slugBase}${ext}`;
  return { ok: true, ext, mimeType, safeName };
}

function sanitizeFolder(raw: string): string {
  const clean = raw.trim().toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(clean) ? clean : "general";
}

function isSupabaseStorageEnabled(): boolean {
  return (
    resolveDataSource("MEDIA") === "db" &&
    Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

function scanLegacyMedia(limit = 240): LegacyMediaItem[] {
  const uploadsRoot = path.resolve(env.LEGACY_DATA_ROOT, "httpdocs", "uploads");
  if (!fs.existsSync(uploadsRoot)) return [];
  const results: LegacyMediaItem[] = [];

  for (const folder of LEGACY_SCAN_FOLDERS) {
    const dir = path.join(uploadsRoot, folder);
    if (!fs.existsSync(dir)) continue;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (results.length >= limit) return results;
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!LEGACY_IMG_EXTS.has(ext)) continue;
      try {
        const stat = fs.statSync(path.join(dir, entry.name));
        results.push({
          folder,
          filename: entry.name,
          publicUrl: `/uploads/${folder}/${encodeURIComponent(entry.name)}`,
          sizeBytes: stat.size,
        });
      } catch {
        // skip unreadable file
      }
    }
  }
  return results;
}

export async function listMediaLibraryAdmin(): Promise<{
  uploaded: MediaAsset[];
  legacyFiles: LegacyMediaItem[];
  storageMode: "supabase" | "local";
}> {
  const uploaded = await getMediaRepo().findAll();
  const legacyFiles = scanLegacyMedia(240);
  return {
    uploaded,
    legacyFiles,
    storageMode: isSupabaseStorageEnabled() ? "supabase" : "local",
  };
}

export async function uploadMediaAssetAdmin(params: {
  originalName: string;
  buffer: Buffer;
  folder?: string;
}): Promise<{ ok: true; item: MediaAsset } | { ok: false; error: string; status: 400 | 500 }> {
  const checked = validateUploadBuffer(params.originalName, params.buffer);
  if (!checked.ok) return { ok: false, error: checked.error, status: 400 };

  const folder = sanitizeFolder(params.folder ?? "general");
  const objectPath = `cms/${folder}/${checked.safeName}`;
  const sha256 = crypto.createHash("sha256").update(params.buffer).digest("hex");

  if (isSupabaseStorageEnabled()) {
    const supabase = createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    });
    const { error } = await supabase.storage
      .from(env.SUPABASE_STORAGE_BUCKET)
      .upload(objectPath, params.buffer, {
        contentType: checked.mimeType,
        upsert: false,
      });
    if (error) {
      return { ok: false, error: "Không thể tải tệp lên kho lưu trữ.", status: 500 };
    }
  } else {
    const localRoot = path.resolve(process.cwd(), "public", "uploads", "cms");
    const targetDir = path.resolve(localRoot, folder);
    const targetFile = path.resolve(targetDir, checked.safeName);
    if (!targetFile.startsWith(localRoot + path.sep)) {
      return { ok: false, error: "Đường dẫn lưu trữ không hợp lệ.", status: 400 };
    }
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(targetFile, params.buffer);
  }

  const created = await getMediaRepo().create({
    objectPath,
    legacyPath: "",
    bucket: env.SUPABASE_STORAGE_BUCKET,
    mimeType: checked.mimeType,
    sizeBytes: params.buffer.byteLength,
    sha256,
    status: "published",
  });
  return { ok: true, item: created };
}

export async function deleteMediaAssetAdmin(
  id: string,
): Promise<{ ok: true; item: MediaAsset } | { ok: false; error: string; status: 404 }> {
  const repo = getMediaRepo();
  const existing = await repo.findById(id);
  if (!existing) return { ok: false, error: "Không tìm thấy tệp trong thư viện.", status: 404 };

  if (isSupabaseStorageEnabled() && existing.objectPath) {
    const supabase = createClient(env.SUPABASE_URL!, env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false },
    });
    await supabase.storage.from(existing.bucket).remove([existing.objectPath]);
  } else if (existing.objectPath) {
    const localRoot = path.resolve(process.cwd(), "public", "uploads", "cms");
    const targetFile = path.resolve(
      process.cwd(),
      "public",
      "uploads",
      ...existing.objectPath.split("/").filter(Boolean),
    );
    if (targetFile.startsWith(localRoot + path.sep) && fs.existsSync(targetFile)) {
      try {
        fs.unlinkSync(targetFile);
      } catch {
        // ignore missing/locked file
      }
    }
  }

  await repo.delete(id);
  return { ok: true, item: existing };
}
