import "server-only";
import crypto from "node:crypto";
import { getDbAdapter } from "@/lib/db-client";
import { leadSchema, type CreateLeadInput, type Lead } from "./schema";
import type { LeadRepository } from "./repository";

function toIsoString(val: unknown): string {
  if (val instanceof Date) return val.toISOString();
  return String(val ?? "");
}

/**
 * PostgreSQL (`consoft_web.leads`) row mapper.
 */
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
    createdAt: toIsoString(row.created_at),
  });
}

export const dbLeadRepo: LeadRepository = {
  async findAll() {
    const rows = await getDbAdapter().selectAll("leads", {
      orderBy: [{ column: "created_at", ascending: false }],
    });
    return rows.map(toLead);
  },
  async create(input: CreateLeadInput) {
    const inserted = await getDbAdapter().insertOne("leads", {
      id: `lead-${crypto.randomUUID()}`,
      legacy_id: null,
      lead_type: input.leadType,
      full_name: input.fullName,
      company: input.company,
      email: input.email,
      phone: input.phone,
      address: input.address,
      subject: input.subject,
      message: input.message,
      source_page: input.sourcePage,
      status: "new",
    });
    return toLead(inserted);
  },
};
