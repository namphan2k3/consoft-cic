import "server-only";
import { siteSettingsSchema, type SiteSettings } from "./schema";
import type { SettingsRepository } from "./repository";

export function toSiteSettings(raw: Record<string, unknown>): SiteSettings {
  return siteSettingsSchema.parse(raw);
}

export const dbSettingsRepo: SettingsRepository = {
  async get() {
    throw new Error("[consoft-web] dbSettingsRepo.get is scheduled for Phase 3.");
  },
};
