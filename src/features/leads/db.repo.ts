import "server-only";
import { leadSchema, type Lead } from "./schema";
import type { LeadRepository } from "./repository";

export function toLead(row: Record<string, unknown>): Lead {
  return leadSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    leadType: row.lead_type ?? "contact",
    fullName: String(row.full_name ?? ""),
    company: String(row.company ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    address: String(row.address ?? ""),
    subject: String(row.subject ?? ""),
    message: String(row.message ?? ""),
    sourcePage: String(row.source_page ?? ""),
    status: row.status ?? "new",
    createdAt: String(row.created_at ?? ""),
  });
}

export const dbLeadRepo: LeadRepository = {
  async findAll() {
    throw new Error("[consoft-web] dbLeadRepo.findAll is scheduled for Phase 3.");
  },
  async create() {
    throw new Error("[consoft-web] dbLeadRepo.create is scheduled for Phase 3.");
  },
};
