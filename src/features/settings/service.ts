import "server-only";
import { getSettingsRepo } from "@/lib/repo-factory";
import type { SiteSettings } from "./schema";

export async function getSiteSettings(): Promise<SiteSettings> {
  return getSettingsRepo().get();
}
