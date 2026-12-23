import "server-only";
import crypto from "node:crypto";
import { getDbAdapter } from "@/lib/db-client";
import { leadSchema, type CreateLeadInput, type Lead, type UpdateLeadInput } from "./schema";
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
  async findById(id: string) {
    const row = await getDbAdapter().selectOne("leads", { id });
    return row ? toLead(row) : null;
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
  async update(id: string, patch: UpdateLeadInput) {
    const values: Record<string, unknown> = {};
    if (patch.status !== undefined) values.status = patch.status;
    if (patch.leadType !== undefined) values.lead_type = patch.leadType;
    if (patch.fullName !== undefined) values.full_name = patch.fullName;
    if (patch.company !== undefined) values.company = patch.company;
    if (patch.email !== undefined) values.email = patch.email;
    if (patch.phone !== undefined) values.phone = patch.phone;
    if (patch.address !== undefined) values.address = patch.address;
    if (patch.subject !== undefined) values.subject = patch.subject;
    if (patch.message !== undefined) values.message = patch.message;
    const updated = await getDbAdapter().updateOne("leads", { id }, values);
    return updated ? toLead(updated) : null;
  },
  async delete(id: string) {
    return getDbAdapter().deleteOne("leads", { id });
  },
};
