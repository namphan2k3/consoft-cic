import "server-only";
import { getDbAdapter } from "@/lib/db-client";
import { partnerSchema, type Partner } from "./schema";
import type { PartnerRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.partners`) row mapper.
 */
export function toPartner(row: Record<string, unknown>): Partner {
  return partnerSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    name: String(row.name ?? ""),
    logoUrl: String(row.logo_url ?? ""),
    websiteUrl: String(row.website_url ?? ""),
    sortOrder: row.sort_order != null ? Number(row.sort_order) : 999,
    status: row.status === "draft" ? "draft" : "published",
  });
}

export const dbPartnerRepo: PartnerRepository = {
  async findAll() {
    const rows = await getDbAdapter().selectAll("partners", {
      orderBy: [{ column: "sort_order", ascending: true }],
    });
    return rows.map(toPartner);
  },
};
