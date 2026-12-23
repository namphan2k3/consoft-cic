import "server-only";
import { z } from "zod";
import { compareByPriorityAndRecency } from "@/lib/types";
import { getBannerRepo } from "@/lib/repo-factory";
import { isSafeImageUrl, isSafeLinkUrl } from "@/lib/sanitize-html";
import {
  createBannerInputSchema,
  updateBannerInputSchema,
  type Banner,
} from "./schema";

export async function getHeroSlides(): Promise<Banner[]> {
  const all = await getBannerRepo().findAll();
  return all
    .filter((b) => b.status === "published" && b.groupKey === "hero_slide" && b.imageUrl)
    .sort((a, b) => {
      const orderDiff = (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999);
      if (orderDiff !== 0) return orderDiff;
      return (b.legacyId ?? 0) - (a.legacyId ?? 0);
    });
}

export async function getInnerBanner(): Promise<Banner | null> {
  const all = await getBannerRepo().findAll();
  return (
    all
      .filter((b) => b.status === "published" && b.groupKey === "inner_banner" && b.imageUrl)
      .sort(compareByPriorityAndRecency)[0] ?? null
  );
}

export async function listAllBannersAdmin(): Promise<Banner[]> {
  const all = await getBannerRepo().findAll();
  return [...all].sort((a, b) => {
    if (a.groupKey !== b.groupKey) return a.groupKey.localeCompare(b.groupKey);
    const diff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
    return diff !== 0 ? diff : a.title.localeCompare(b.title, "vi");
  });
}

export async function getBannerByIdAdmin(id: string): Promise<Banner | null> {
  return getBannerRepo().findById(id);
}

export async function createBannerAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: Banner } | { ok: false; error: string; status: 400 }> {
  const parsed = createBannerInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu banner không hợp lệ.",
      status: 400,
    };
  }
  const data = parsed.data;
  if (!isSafeImageUrl(data.imageUrl)) {
    return { ok: false, error: "Đường dẫn ảnh không hợp lệ hoặc không an toàn.", status: 400 };
  }
  if (data.linkUrl && !isSafeLinkUrl(data.linkUrl)) {
    return { ok: false, error: "Liên kết đích không hợp lệ hoặc không an toàn.", status: 400 };
  }
  const created = await getBannerRepo().create(data);
  return { ok: true, item: created };
}

export async function updateBannerAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: Banner } | { ok: false; error: string; status: 400 | 404 }> {
  const parsed = updateBannerInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
  }
  const data = parsed.data;
  if (data.imageUrl !== undefined && !isSafeImageUrl(data.imageUrl)) {
    return { ok: false, error: "Đường dẫn ảnh không hợp lệ hoặc không an toàn.", status: 400 };
  }
  if (data.linkUrl !== undefined && data.linkUrl && !isSafeLinkUrl(data.linkUrl)) {
    return { ok: false, error: "Liên kết đích không hợp lệ hoặc không an toàn.", status: 400 };
  }
  const updated = await getBannerRepo().update(id, data);
  if (!updated) return { ok: false, error: "Không tìm thấy banner.", status: 404 };
  return { ok: true, item: updated };
}

export async function deleteBannerAdmin(id: string): Promise<boolean> {
  return getBannerRepo().delete(id);
}

const bulkBannersActionSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Vui lòng chọn ít nhất 1 banner.").max(100),
  action: z.enum(["publish", "draft", "delete"]),
});

export async function bulkActionBannersAdmin(
  rawInput: unknown,
): Promise<{ ok: true; affected: number } | { ok: false; error: string; status: 400 }> {
  const parsed = bulkBannersActionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu thao tác hàng loạt không hợp lệ.",
      status: 400,
    };
  }
  const repo = getBannerRepo();
  const uniqueIds = Array.from(new Set(parsed.data.ids));
  let affected = 0;
  for (const id of uniqueIds) {
    if (parsed.data.action === "delete") {
      if (await repo.delete(id)) affected++;
    } else {
      const status = parsed.data.action === "publish" ? "published" : "draft";
      if (await repo.update(id, { status })) affected++;
    }
  }
  return { ok: true, affected };
}
