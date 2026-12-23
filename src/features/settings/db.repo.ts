import "server-only";
import { getDbAdapter } from "@/lib/db-client";
import { siteSettingsSchema, type SiteSettings } from "./schema";
import type { SettingsRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.site_settings`) value mapper.
 */
export function toSiteSettings(raw: Record<string, unknown>): SiteSettings {
  return siteSettingsSchema.parse(raw);
}

export const dbSettingsRepo: SettingsRepository = {
  async get() {
    const row = await getDbAdapter().selectOne("site_settings", { key: "general" });
    if (!row || !row.value_json || typeof row.value_json !== "object") {
      throw new Error("[consoft-web db] Missing site_settings row for key='general'.");
    }
    return toSiteSettings(row.value_json as Record<string, unknown>);
  },
  async update(next) {
    const validated = siteSettingsSchema.parse(next);
    const saved = await getDbAdapter().upsertOne(
      "site_settings",
      { key: "general", value_json: JSON.stringify(validated) },
      "key",
    );
    const raw =
      saved.value_json && typeof saved.value_json === "object"
        ? (saved.value_json as Record<string, unknown>)
        : validated;
    return toSiteSettings(raw);
  },
};
