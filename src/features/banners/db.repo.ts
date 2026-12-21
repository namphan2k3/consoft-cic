import "server-only";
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
};
