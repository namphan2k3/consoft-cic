import "server-only";
import { loadMockJson } from "@/lib/mock-loader";
import { siteSettingsSchema, type SiteSettings } from "./schema";
import type { SettingsRepository } from "./repository";

export const mockSettingsRepo: SettingsRepository = {
  async get() {
    return loadMockJson("settings.json", (raw) => siteSettingsSchema.parse(raw));
  },
};
