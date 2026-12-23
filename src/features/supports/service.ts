import "server-only";
import { z } from "zod";
import { compareByPriorityAndRecency } from "@/lib/types";
import { getSupportRepo } from "@/lib/repo-factory";
import {
  createSupportInputSchema,
  updateSupportInputSchema,
  type SupportContact,
} from "./schema";

export function normalizePhoneHref(phone: string, explicit?: string): string {
  const raw = (explicit ?? "").trim();
  if (raw && /^tel:[+\d]+$/i.test(raw)) return raw;
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "";
}

export function normalizeZaloUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/[^\d]/g, "");
  if (digits.length >= 8 && digits.length <= 15) {
    return `https://zalo.me/${digits}`;
  }
  return null;
}

export async function getSupportsByRegion(): Promise<{
  north: SupportContact[];
  south: SupportContact[];
}> {
  const all = await getSupportRepo().findAll();
  const active = all
    .filter((s) => s.status === "published")
    .sort(compareByPriorityAndRecency);
  return {
    north: active.filter((s) => s.region === "north"),
    south: active.filter((s) => s.region === "south"),
  };
}

export async function listAllSupportsAdmin(): Promise<SupportContact[]> {
  const all = await getSupportRepo().findAll();
  return [...all].sort((a, b) => {
    if (a.region !== b.region) return a.region.localeCompare(b.region);
    const diff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
    return diff !== 0 ? diff : a.fullName.localeCompare(b.fullName, "vi");
  });
}

export async function getSupportByIdAdmin(id: string): Promise<SupportContact | null> {
  return getSupportRepo().findById(id);
}

export async function createSupportAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: SupportContact } | { ok: false; error: string; status: 400 }> {
  const parsed = createSupportInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu nhân viên hỗ trợ không hợp lệ.",
      status: 400,
    };
  }
  const data = parsed.data;
  const zalo = normalizeZaloUrl(data.zalo);
  if (zalo === null) {
    return { ok: false, error: "Vui lòng nhập số điện thoại Zalo hoặc đường dẫn https:// hợp lệ.", status: 400 };
  }
  const created = await getSupportRepo().create({
    ...data,
    phoneHref: normalizePhoneHref(data.phone, data.phoneHref),
    zalo,
  });
  return { ok: true, item: created };
}

export async function updateSupportAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: SupportContact } | { ok: false; error: string; status: 400 | 404 }> {
  const parsed = updateSupportInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
  }
  const repo = getSupportRepo();
  const current = await repo.findById(id);
  if (!current) return { ok: false, error: "Không tìm thấy nhân viên hỗ trợ.", status: 404 };

  const data = parsed.data;
  const patch: Parameters<typeof repo.update>[1] = {};
  if (data.fullName !== undefined) patch.fullName = data.fullName;
  if (data.region !== undefined) patch.region = data.region;
  if (data.email !== undefined) patch.email = data.email;
  if (data.sortOrder !== undefined) patch.sortOrder = data.sortOrder;
  if (data.status !== undefined) patch.status = data.status;
  if (data.phone !== undefined || data.phoneHref !== undefined) {
    const nextPhone = data.phone ?? current.phone;
    patch.phone = nextPhone;
    patch.phoneHref = normalizePhoneHref(nextPhone, data.phoneHref);
  }
  if (data.zalo !== undefined) {
    const zalo = normalizeZaloUrl(data.zalo);
    if (zalo === null) {
      return { ok: false, error: "Vui lòng nhập số điện thoại Zalo hoặc đường dẫn https:// hợp lệ.", status: 400 };
    }
    patch.zalo = zalo;
  }

  const updated = await repo.update(id, patch);
  if (!updated) return { ok: false, error: "Không tìm thấy nhân viên hỗ trợ.", status: 404 };
  return { ok: true, item: updated };
}

export async function deleteSupportAdmin(id: string): Promise<boolean> {
  return getSupportRepo().delete(id);
}

const bulkSupportsActionSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Vui lòng chọn ít nhất 1 nhân viên hỗ trợ.").max(100),
  action: z.enum(["publish", "draft", "delete"]),
});

export async function bulkActionSupportsAdmin(
  rawInput: unknown,
): Promise<{ ok: true; affected: number } | { ok: false; error: string; status: 400 }> {
  const parsed = bulkSupportsActionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu thao tác hàng loạt không hợp lệ.",
      status: 400,
    };
  }
  const repo = getSupportRepo();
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
