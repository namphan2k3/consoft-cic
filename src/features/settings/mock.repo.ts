import "server-only";
import { loadMockJson } from "@/lib/mock-loader";
import { siteSettingsSchema, type SiteSettings } from "./schema";
import type { SettingsRepository } from "./repository";

let sessionSettings: SiteSettings | null = null;

export const mockSettingsRepo: SettingsRepository = {
  async get() {
    if (!sessionSettings) {
      sessionSettings = loadMockJson("settings.json", (raw) =>
        siteSettingsSchema.parse(raw),
      );
    }
    return sessionSettings;
  },
  async update(next) {
    sessionSettings = siteSettingsSchema.parse(next);
    return sessionSettings;
  },
};
