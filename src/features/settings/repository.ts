import type { SiteSettings } from "./schema";

export interface SettingsRepository {
  get(): Promise<SiteSettings>;
}
