import "server-only";
import crypto from "node:crypto";
import { getDbAdapter } from "@/lib/db-client";
import { mediaAssetSchema, type MediaAsset } from "./schema";
import type { MediaRepository } from "./repository";

function toIso(val: unknown): string {
  if (val instanceof Date) return val.toISOString();
  return String(val ?? "");
}

export function toMediaAsset(row: Record<string, unknown>): MediaAsset {
  const objectPath = String(row.object_path ?? "");
  return mediaAssetSchema.parse({
    id: String(row.id ?? ""),
    objectPath,
    legacyPath: String(row.legacy_path ?? ""),
    bucket: String(row.bucket ?? "consoft-media"),
    mimeType: String(row.mime_type ?? "application/octet-stream"),
    sizeBytes: Number(row.size_bytes ?? 0),
    sha256: String(row.sha256 ?? ""),
    status: row.status === "draft" ? "draft" : "published",
    createdAt: toIso(row.created_at),
    publicUrl: `/uploads/${objectPath.replace(/^\/+/, "")}`,
  });
}

export const dbMediaRepo: MediaRepository = {
  async findAll() {
    const rows = await getDbAdapter().selectAll("media_assets", {
      orderBy: [{ column: "created_at", ascending: false }],
    });
    return rows.map(toMediaAsset);
  },
  async findById(id) {
    const row = await getDbAdapter().selectOne("media_assets", { id });
    return row ? toMediaAsset(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("media_assets", {
      id: `med-${crypto.randomUUID()}`,
      object_path: input.objectPath,
      legacy_path: input.legacyPath,
      bucket: input.bucket,
      mime_type: input.mimeType,
      size_bytes: input.sizeBytes,
      sha256: input.sha256,
      status: input.status,
    });
    return toMediaAsset(inserted);
  },
  async delete(id) {
    return getDbAdapter().deleteOne("media_assets", { id });
  },
};
