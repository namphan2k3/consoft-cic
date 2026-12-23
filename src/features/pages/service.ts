import "server-only";
import { getPageRepo } from "@/lib/repo-factory";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { toVietnameseSlug } from "@/lib/slug";
import {
  createStaticPageInputSchema,
  updateStaticPageInputSchema,
  type PageExtraJson,
  type StaticPage,
} from "./schema";

export const PROTECTED_PAGE_SLUGS = new Set(["footer", "hotline", "contact"]);

function sanitizeExtra(extra: PageExtraJson): PageExtraJson {
  return {
    hnHtml: sanitizeHtml(extra.hnHtml),
    hnHtmlEn: sanitizeHtml(extra.hnHtmlEn),
    hcmHtml: sanitizeHtml(extra.hcmHtml),
    hcmHtmlEn: sanitizeHtml(extra.hcmHtmlEn),
  };
}

function hasPageEnContent(enData?: StaticPage["enData"]): boolean {
  if (!enData) return false;
  return Boolean(
    enData.title.trim() || enData.contentHtml.trim() || enData.seo.title.trim(),
  );
}

export async function getStaticPageBySlug(slug: string): Promise<StaticPage | null> {
  const page = await getPageRepo().findBySlug(slug);
  if (!page || page.status !== "published") return null;
  return page;
}

export async function listAllPagesAdmin(): Promise<StaticPage[]> {
  const all = await getPageRepo().findAll();
  return [...all].sort((a, b) => a.slug.localeCompare(b.slug, "vi"));
}

export async function getPageByIdAdmin(id: string): Promise<StaticPage | null> {
  return getPageRepo().findById(id);
}

export async function createPageAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: StaticPage } | { ok: false; error: string; status: 400 | 409 }> {
  const parsed = createStaticPageInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu trang tĩnh không hợp lệ.",
      status: 400,
    };
  }
  const data = parsed.data;
  const slug = toVietnameseSlug(data.slug || data.title);
  if (!slug) {
    return { ok: false, error: "Đường dẫn trang không hợp lệ.", status: 400 };
  }
  const repo = getPageRepo();
  const conflict = await repo.findBySlug(slug);
  if (conflict) {
    return {
      ok: false,
      error: `Đường dẫn "${slug}" đã tồn tại. Vui lòng chọn đường dẫn khác.`,
      status: 409,
    };
  }
  const enData = { ...data.enData, contentHtml: sanitizeHtml(data.enData.contentHtml) };
  const created = await repo.create({
    ...data,
    slug,
    contentHtml: sanitizeHtml(data.contentHtml),
    extraJson: sanitizeExtra(data.extraJson),
    enData,
    enStatus: hasPageEnContent(enData) ? "legacy_import" : "none",
  });
  return { ok: true, item: created };
}

export async function updatePageAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: StaticPage } | { ok: false; error: string; status: 400 | 404 | 409 }> {
  const parsed = updateStaticPageInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
  }
  const repo = getPageRepo();
  const current = await repo.findById(id);
  if (!current) return { ok: false, error: "Không tìm thấy trang tĩnh.", status: 404 };

  const data = parsed.data;
  const patch: Parameters<typeof repo.update>[1] = {};
  if (data.title !== undefined) patch.title = data.title;
  if (data.contentHtml !== undefined) patch.contentHtml = sanitizeHtml(data.contentHtml);
  if (data.extraJson !== undefined) patch.extraJson = sanitizeExtra(data.extraJson);
  if (data.status !== undefined) patch.status = data.status;
  if (data.seo !== undefined) patch.seo = data.seo;
  if (data.slug !== undefined) {
    const cleanSlug = toVietnameseSlug(data.slug || current.title);
    if (!cleanSlug) return { ok: false, error: "Đường dẫn trang không hợp lệ.", status: 400 };
    if (PROTECTED_PAGE_SLUGS.has(current.slug) && cleanSlug !== current.slug) {
      return {
        ok: false,
        error: `Không thể đổi đường dẫn của trang hệ thống "${current.slug}".`,
        status: 400,
      };
    }
    if (cleanSlug !== current.slug) {
      const conflict = await repo.findBySlug(cleanSlug);
      if (conflict && conflict.id !== id) {
        return {
          ok: false,
          error: `Đường dẫn "${cleanSlug}" đã được sử dụng bởi trang khác.`,
          status: 409,
        };
      }
      patch.slug = cleanSlug;
    }
  }
  if (data.enData !== undefined) {
    const cleanEn = { ...data.enData, contentHtml: sanitizeHtml(data.enData.contentHtml) };
    patch.enData = cleanEn;
    patch.enStatus = hasPageEnContent(cleanEn) ? "legacy_import" : "none";
  }

  const updated = await repo.update(id, patch);
  if (!updated) return { ok: false, error: "Không tìm thấy trang tĩnh.", status: 404 };
  return { ok: true, item: updated };
}

export async function deletePageAdmin(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string; status: 400 | 404 }> {
  const repo = getPageRepo();
  const current = await repo.findById(id);
  if (!current) return { ok: false, error: "Không tìm thấy trang tĩnh.", status: 404 };
  if (PROTECTED_PAGE_SLUGS.has(current.slug)) {
    return {
      ok: false,
      error: `Không thể xóa trang hệ thống "${current.title}". Bạn có thể chỉnh sửa nội dung hoặc ẩn trang.`,
      status: 400,
    };
  }
  await repo.delete(id);
  return { ok: true };
}
