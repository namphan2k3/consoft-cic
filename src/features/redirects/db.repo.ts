import "server-only";
import crypto from "node:crypto";
import { getDbAdapter } from "@/lib/db-client";
import { redirectRuleSchema, type RedirectRule } from "./schema";
import type { RedirectRepository } from "./repository";

export function toRedirectRule(row: Record<string, unknown>): RedirectRule {
  return redirectRuleSchema.parse({
    id: String(row.id ?? ""),
    sourcePath: String(row.source_path ?? "").toLowerCase(),
    destinationPath: String(row.destination_path ?? ""),
    statusCode: row.status_code != null ? Number(row.status_code) : 308,
    isActive: row.is_active !== false,
  });
}

export const dbRedirectRepo: RedirectRepository = {
  async findAll() {
    const rows = await getDbAdapter().selectAll("redirects", {
      orderBy: [{ column: "source_path", ascending: true }],
    });
    return rows.map(toRedirectRule);
  },
  async findById(id) {
    const row = await getDbAdapter().selectOne("redirects", { id });
    return row ? toRedirectRule(row) : null;
  },
  async findBySourcePath(sourcePath) {
    const normalized = sourcePath.toLowerCase();
    const row = await getDbAdapter().selectOne("redirects", {
      source_path: normalized,
      is_active: true,
    });
    return row ? toRedirectRule(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("redirects", {
      id: `redir-${crypto.randomUUID()}`,
      source_path: input.sourcePath.toLowerCase(),
      destination_path: input.destinationPath,
      status_code: input.statusCode,
      is_active: input.isActive,
    });
    return toRedirectRule(inserted);
  },
  async update(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.sourcePath !== undefined) values.source_path = patch.sourcePath.toLowerCase();
    if (patch.destinationPath !== undefined) values.destination_path = patch.destinationPath;
    if (patch.statusCode !== undefined) values.status_code = patch.statusCode;
    if (patch.isActive !== undefined) values.is_active = patch.isActive;
    const updated = await getDbAdapter().updateOne("redirects", { id }, values);
    return updated ? toRedirectRule(updated) : null;
  },
  async delete(id) {
    return getDbAdapter().deleteOne("redirects", { id });
  },
};
