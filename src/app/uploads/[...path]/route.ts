import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { resolveDataSource } from "@/lib/repo-factory";
import {
  MIME_BY_EXT,
  resolveMediaStorageRedirectUrl,
  sanitizeMediaSegments,
} from "@/lib/media-storage";

/**
 * Dual-mode media handler:
 * - `mock`: read-only local proxy from `${LEGACY_DATA_ROOT}/httpdocs/uploads` (ADR-008)
 * - `db` (DATA_SOURCE_MEDIA=db + SUPABASE_URL): 302 redirect to `consoft-media` Storage bucket
 */
export async function GET(
  _req: Request,
  context: { params: { path: string[] } },
) {
  const rawSegments = context.params.path ?? [];
  const checked = sanitizeMediaSegments(rawSegments);
  if (!checked.ok) {
    return new NextResponse(checked.status === 403 ? "Forbidden" : "Not found", {
      status: checked.status,
    });
  }

  // 1. Always check local CMS uploads directory first (`public/uploads/...`)
  const localUploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  const localResolved = path.resolve(localUploadsRoot, ...checked.segments);
  const localPrefix = localUploadsRoot.endsWith(path.sep)
    ? localUploadsRoot
    : `${localUploadsRoot}${path.sep}`;
  if (
    localResolved.startsWith(localPrefix) &&
    fs.existsSync(localResolved) &&
    fs.statSync(localResolved).isFile()
  ) {
    const data = fs.readFileSync(localResolved);
    const contentType = MIME_BY_EXT[checked.ext] ?? "application/octet-stream";
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(data.byteLength),
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  // 2. Supabase Storage redirect when MEDIA=db
  if (resolveDataSource("MEDIA") === "db" && env.SUPABASE_URL) {
    const redirected = resolveMediaStorageRedirectUrl(
      rawSegments,
      env.SUPABASE_URL,
      env.SUPABASE_STORAGE_BUCKET,
    );
    if (!redirected.ok) {
      return new NextResponse(
        redirected.status === 403 ? "Forbidden" : "Not found",
        { status: redirected.status },
      );
    }
    return NextResponse.redirect(redirected.url, 302);
  }

  const uploadsRoot = path.resolve(env.LEGACY_DATA_ROOT, "httpdocs", "uploads");
  const resolved = path.resolve(uploadsRoot, ...checked.segments);
  const rootPrefix = uploadsRoot.endsWith(path.sep)
    ? uploadsRoot
    : `${uploadsRoot}${path.sep}`;
  if (!resolved.startsWith(rootPrefix)) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return new NextResponse("Not found", { status: 404 });
  }

  const data = fs.readFileSync(resolved);
  const contentType = MIME_BY_EXT[checked.ext] ?? "application/octet-stream";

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
