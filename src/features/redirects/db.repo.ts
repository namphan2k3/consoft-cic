import "server-only";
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
  async findBySourcePath(sourcePath: string) {
    const normalized = sourcePath.toLowerCase();
    const row = await getDbAdapter().selectOne("redirects", {
      source_path: normalized,
      is_active: true,
    });
    return row ? toRedirectRule(row) : null;
  },
};
