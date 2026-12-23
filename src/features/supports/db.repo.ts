import "server-only";
import crypto from "node:crypto";
import { getDbAdapter } from "@/lib/db-client";
import { supportSchema, type SupportContact } from "./schema";
import type { SupportRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.supports`) row mapper.
 */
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
    const rows = await getDbAdapter().selectAll("supports", {
      orderBy: [{ column: "sort_order", ascending: true }],
    });
    return rows.map(toSupportContact);
  },
  async findById(id) {
    const row = await getDbAdapter().selectOne("supports", { id });
    return row ? toSupportContact(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("supports", {
      id: `sup-${crypto.randomUUID()}`,
      legacy_id: null,
      full_name: input.fullName,
      region: input.region,
      phone: input.phone,
      phone_href: input.phoneHref,
      email: input.email,
      zalo: input.zalo,
      sort_order: input.sortOrder,
      status: input.status,
    });
    return toSupportContact(inserted);
  },
  async update(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.fullName !== undefined) values.full_name = patch.fullName;
    if (patch.region !== undefined) values.region = patch.region;
    if (patch.phone !== undefined) values.phone = patch.phone;
    if (patch.phoneHref !== undefined) values.phone_href = patch.phoneHref;
    if (patch.email !== undefined) values.email = patch.email;
    if (patch.zalo !== undefined) values.zalo = patch.zalo;
    if (patch.sortOrder !== undefined) values.sort_order = patch.sortOrder;
    if (patch.status !== undefined) values.status = patch.status;
    const updated = await getDbAdapter().updateOne("supports", { id }, values);
    return updated ? toSupportContact(updated) : null;
  },
  async delete(id) {
    return getDbAdapter().deleteOne("supports", { id });
  },
};
