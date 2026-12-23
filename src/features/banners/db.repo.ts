import "server-only";
import crypto from "node:crypto";
import { getDbAdapter } from "@/lib/db-client";
import { bannerSchema, type Banner } from "./schema";
import type { BannerRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.banners`) row mapper.
 */
export function toBanner(row: Record<string, unknown>): Banner {
  return bannerSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    groupKey: row.group_key === "inner_banner" ? "inner_banner" : "hero_slide",
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    imageUrl: String(row.image_url ?? ""),
    linkUrl: String(row.link_url ?? ""),
    sortOrder: row.sort_order != null ? Number(row.sort_order) : 999,
    status: row.status === "draft" ? "draft" : "published",
    enData: row.en_data ?? {},
  });
}

export const dbBannerRepo: BannerRepository = {
  async findAll() {
    const rows = await getDbAdapter().selectAll("banners", {
      orderBy: [{ column: "sort_order", ascending: true }],
    });
    return rows.map(toBanner);
  },
  async findById(id) {
    const row = await getDbAdapter().selectOne("banners", { id });
    return row ? toBanner(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("banners", {
      id: `ban-${crypto.randomUUID()}`,
      legacy_id: null,
      group_key: input.groupKey,
      title: input.title,
      description: input.description,
      image_url: input.imageUrl,
      link_url: input.linkUrl,
      sort_order: input.sortOrder,
      status: input.status,
      en_data: JSON.stringify(input.enData),
    });
    return toBanner(inserted);
  },
  async update(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.groupKey !== undefined) values.group_key = patch.groupKey;
    if (patch.title !== undefined) values.title = patch.title;
    if (patch.description !== undefined) values.description = patch.description;
    if (patch.imageUrl !== undefined) values.image_url = patch.imageUrl;
    if (patch.linkUrl !== undefined) values.link_url = patch.linkUrl;
    if (patch.sortOrder !== undefined) values.sort_order = patch.sortOrder;
    if (patch.status !== undefined) values.status = patch.status;
    if (patch.enData !== undefined) values.en_data = JSON.stringify(patch.enData);
    const updated = await getDbAdapter().updateOne("banners", { id }, values);
    return updated ? toBanner(updated) : null;
  },
  async delete(id) {
    return getDbAdapter().deleteOne("banners", { id });
  },
};
