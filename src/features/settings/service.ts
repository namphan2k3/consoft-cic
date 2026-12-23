import "server-only";
import { getSettingsRepo } from "@/lib/repo-factory";
import { isSafeLinkUrl } from "@/lib/sanitize-html";
import { siteSettingsSchema, type SiteSettings } from "./schema";

export async function getSiteSettings(): Promise<SiteSettings> {
  return getSettingsRepo().get();
}

export async function updateSiteSettingsAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: SiteSettings } | { ok: false; error: string; status: 400 }> {
  const parsed = siteSettingsSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cài đặt không hợp lệ.",
      status: 400,
    };
  }
  const data = parsed.data;
  if (data.facebookUrl && !isSafeLinkUrl(data.facebookUrl)) {
    return { ok: false, error: "Đường dẫn Facebook không hợp lệ.", status: 400 };
  }
  if (data.youtubeUrl && !isSafeLinkUrl(data.youtubeUrl)) {
    return { ok: false, error: "Đường dẫn YouTube không hợp lệ.", status: 400 };
  }
  if (data.zaloUrl && !isSafeLinkUrl(data.zaloUrl)) {
    return { ok: false, error: "Đường dẫn Zalo không hợp lệ.", status: 400 };
  }

  const saved = await getSettingsRepo().update(data);
  return { ok: true, item: saved };
}
