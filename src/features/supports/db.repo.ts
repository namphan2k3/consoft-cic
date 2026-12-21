import "server-only";
import { supportSchema, type SupportContact } from "./schema";
import type { SupportRepository } from "./repository";

export function toSupportContact(row: Record<string, unknown>): SupportContact {
  return supportSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    fullName: String(row.full_name ?? ""),
    region: row.region === "south" ? "south" : "north",
    phone: String(row.phone ?? ""),
    phoneHref: String(row.phone_href ?? ""),
    email: String(row.email ?? ""),
    zalo: String(row.zalo ?? ""),
    sortOrder: row.sort_order != null ? Number(row.sort_order) : 999,
    status: row.status === "draft" ? "draft" : "published",
  });
}

export const dbSupportRepo: SupportRepository = {
  async findAll() {
    throw new Error("[consoft-web] dbSupportRepo.findAll is scheduled for Phase 3.");
  },
};
