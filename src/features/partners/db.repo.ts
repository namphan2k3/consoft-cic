import "server-only";
import crypto from "node:crypto";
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
  async findById(id) {
    const row = await getDbAdapter().selectOne("partners", { id });
    return row ? toPartner(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("partners", {
      id: `prt-${crypto.randomUUID()}`,
      legacy_id: null,
      name: input.name,
      logo_url: input.logoUrl,
      website_url: input.websiteUrl,
      sort_order: input.sortOrder,
      status: input.status,
    });
    return toPartner(inserted);
  },
  async update(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.name !== undefined) values.name = patch.name;
    if (patch.logoUrl !== undefined) values.logo_url = patch.logoUrl;
    if (patch.websiteUrl !== undefined) values.website_url = patch.websiteUrl;
    if (patch.sortOrder !== undefined) values.sort_order = patch.sortOrder;
    if (patch.status !== undefined) values.status = patch.status;
    const updated = await getDbAdapter().updateOne("partners", { id }, values);
    return updated ? toPartner(updated) : null;
  },
  async delete(id) {
    return getDbAdapter().deleteOne("partners", { id });
  },
};
