import path from "node:path";

export const MIME_BY_EXT: Record<string, string> = {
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
  ".txt": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
};

export const FORBIDDEN_MEDIA_EXTS = new Set([
  ".php",
  ".phtml",
  ".asp",
  ".aspx",
  ".ini",
  ".config",
  ".htaccess",
  ".exe",
  ".msi",
  ".bat",
  ".sh",
]);

export function sanitizeMediaSegments(rawSegments: string[]): {
  ok: true;
  segments: string[];
  ext: string;
} | {
  ok: false;
  status: 403 | 404;
} {
  if (!rawSegments || rawSegments.length === 0) {
    return { ok: false, status: 404 };
  }

  const decoded = rawSegments.map((seg) => {
    try {
      return decodeURIComponent(seg);
    } catch {
      return seg;
    }
  });

  if (
    decoded.some(
      (s) =>
        s.length === 0 ||
        s.includes("..") ||
        s.includes("\0") ||
        s.includes("\\") ||
        s.includes("/"),
    )
  ) {
    return { ok: false, status: 403 };
  }

  const last = decoded[decoded.length - 1] ?? "";
  const ext = path.extname(last).toLowerCase();
  if (FORBIDDEN_MEDIA_EXTS.has(ext)) {
    return { ok: false, status: 403 };
  }

  return { ok: true, segments: decoded, ext };
}

export function resolveMediaStorageRedirectUrl(
  rawSegments: string[],
  supabaseUrl: string,
  bucket: string,
): { ok: true; url: string } | { ok: false; status: 403 | 404 } {
  const checked = sanitizeMediaSegments(rawSegments);
  if (!checked.ok) return checked;

  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const cleanBucket = bucket.replace(/^\/+|\/+$/g, "");
  const encodedPath = checked.segments.map((s) => encodeURIComponent(s)).join("/");
  return {
    ok: true,
    url: `${baseUrl}/storage/v1/object/public/${cleanBucket}/${encodedPath}`,
  };
}
