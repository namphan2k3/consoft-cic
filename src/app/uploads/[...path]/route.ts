import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";

const MIME_BY_EXT: Record<string, string> = {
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

const FORBIDDEN_EXTS = new Set([".php", ".phtml", ".asp", ".aspx", ".ini", ".config", ".htaccess"]);

/**
 * Read-only local media proxy serving legacy `/uploads/**` directly from
 * `${LEGACY_DATA_ROOT}/httpdocs/uploads` (ADR-008) without duplicating 2.3 GB into Git.
 */
export async function GET(
  _req: Request,
  context: { params: { path: string[] } },
) {
  const segments = context.params.path ?? [];
  if (segments.length === 0) {
    return new NextResponse("Not found", { status: 404 });
  }

  const uploadsRoot = path.resolve(env.LEGACY_DATA_ROOT, "httpdocs", "uploads");
  const decodedSegments = segments.map((seg) => {
    try {
      return decodeURIComponent(seg);
    } catch {
      return seg;
    }
  });

  // Block path traversal and null bytes
  if (decodedSegments.some((s) => s.includes("..") || s.includes("\0") || s.includes("\\"))) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const resolved = path.resolve(uploadsRoot, ...decodedSegments);
  const rootPrefix = uploadsRoot.endsWith(path.sep) ? uploadsRoot : `${uploadsRoot}${path.sep}`;
  if (!resolved.startsWith(rootPrefix)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const ext = path.extname(resolved).toLowerCase();
  if (FORBIDDEN_EXTS.has(ext)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return new NextResponse("Not found", { status: 404 });
  }

  const data = fs.readFileSync(resolved);
  const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";

  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(data.byteLength),
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
