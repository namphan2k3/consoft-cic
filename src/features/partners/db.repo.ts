import "server-only";
import { partnerSchema, type Partner } from "./schema";
import type { PartnerRepository } from "./repository";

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
    throw new Error("[consoft-web] dbPartnerRepo.findAll is scheduled for Phase 3.");
  },
};
