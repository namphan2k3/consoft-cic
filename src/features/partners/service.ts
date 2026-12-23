import "server-only";
import { z } from "zod";
import { compareByPriorityAndRecency } from "@/lib/types";
import { getPartnerRepo } from "@/lib/repo-factory";
import { isSafeImageUrl, isSafeLinkUrl } from "@/lib/sanitize-html";
import {
  createPartnerInputSchema,
  updatePartnerInputSchema,
  type Partner,
} from "./schema";

export async function listActivePartners(): Promise<Partner[]> {
  const all = await getPartnerRepo().findAll();
  return all
    .filter((p) => p.status === "published" && p.logoUrl)
    .sort(compareByPriorityAndRecency);
}

export async function listAllPartnersAdmin(): Promise<Partner[]> {
  const all = await getPartnerRepo().findAll();
  return [...all].sort((a, b) => {
    const diff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
    return diff !== 0 ? diff : a.name.localeCompare(b.name, "vi");
  });
}

export async function getPartnerByIdAdmin(id: string): Promise<Partner | null> {
  return getPartnerRepo().findById(id);
}

export async function createPartnerAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: Partner } | { ok: false; error: string; status: 400 }> {
  const parsed = createPartnerInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu đối tác không hợp lệ.",
      status: 400,
    };
  }
  const data = parsed.data;
  if (!isSafeImageUrl(data.logoUrl)) {
    return { ok: false, error: "Đường dẫn logo không hợp lệ hoặc không an toàn.", status: 400 };
  }
  if (data.websiteUrl && !isSafeLinkUrl(data.websiteUrl)) {
    return { ok: false, error: "Liên kết website không hợp lệ hoặc không an toàn.", status: 400 };
  }
  const created = await getPartnerRepo().create(data);
  return { ok: true, item: created };
}

export async function updatePartnerAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: Partner } | { ok: false; error: string; status: 400 | 404 }> {
  const parsed = updatePartnerInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
  }
  const data = parsed.data;
  if (data.logoUrl !== undefined && !isSafeImageUrl(data.logoUrl)) {
    return { ok: false, error: "Đường dẫn logo không hợp lệ hoặc không an toàn.", status: 400 };
  }
  if (data.websiteUrl !== undefined && data.websiteUrl && !isSafeLinkUrl(data.websiteUrl)) {
    return { ok: false, error: "Liên kết website không hợp lệ hoặc không an toàn.", status: 400 };
  }
  const updated = await getPartnerRepo().update(id, data);
  if (!updated) return { ok: false, error: "Không tìm thấy khách hàng / đối tác.", status: 404 };
  return { ok: true, item: updated };
}

export async function deletePartnerAdmin(id: string): Promise<boolean> {
  return getPartnerRepo().delete(id);
}

const bulkPartnersActionSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Vui lòng chọn ít nhất 1 đối tác.").max(100),
  action: z.enum(["publish", "draft", "delete"]),
});

export async function bulkActionPartnersAdmin(
  rawInput: unknown,
): Promise<{ ok: true; affected: number } | { ok: false; error: string; status: 400 }> {
  const parsed = bulkPartnersActionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu thao tác hàng loạt không hợp lệ.",
      status: 400,
    };
  }
  const repo = getPartnerRepo();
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
