import "server-only";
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
};
