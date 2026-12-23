import "server-only";
import { z } from "zod";
import {
  compareByPriorityAndRecency,
  normalizeVietnameseSearch,
  type Locale,
} from "@/lib/types";
import { getArticleRepo } from "@/lib/repo-factory";
import { isSafeImageUrl, sanitizeHtml } from "@/lib/sanitize-html";
import { toVietnameseSlug } from "@/lib/slug";
import {
  createArticleCategoryInputSchema,
  createArticleInputSchema,
  updateArticleCategoryInputSchema,
  updateArticleInputSchema,
  type Article,
  type ArticleCategory,
} from "./schema";

export function parsePublishedTime(raw: string): number {
  const s = raw.trim();
  if (!s) return 0;
  const iso = Date.parse(s);
  if (!Number.isNaN(iso)) return iso;
  const vn = s.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (vn) {
    const [, dd, mm, yyyy] = vn;
    const t = Date.parse(`${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}T00:00:00+07:00`);
    return Number.isNaN(t) ? 0 : t;
  }
  return 0;
}

function compareNewsByPriorityThenDate(a: Article, b: Article): number {
  const orderDiff = (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999);
  if (orderDiff !== 0) return orderDiff;
  const tDiff = parsePublishedTime(b.publishedAt) - parsePublishedTime(a.publishedAt);
  if (tDiff !== 0) return tDiff;
  return (b.legacyId ?? 0) - (a.legacyId ?? 0);
}

async function getNewsCategoryIds(): Promise<Set<string>> {
  const cats = await getArticleRepo().findAllCategories();
  const ids = new Set<string>(["1"]);
  for (const c of cats) {
    if (c.isNewsRoot) ids.add(c.id);
  }
  return ids;
}

export async function listNews(
  page = 1,
  pageSize = 12,
): Promise<{ items: Article[]; total: number; totalPages: number; page: number }> {
  const [all, newsIds] = await Promise.all([
    getArticleRepo().findAll(),
    getNewsCategoryIds(),
  ]);
  const news = all
    .filter((a) => a.status === "published" && newsIds.has(a.categoryId))
    .sort(compareNewsByPriorityThenDate);
  const total = news.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: news.slice(start, start + pageSize),
    total,
    totalPages,
    page: safePage,
  };
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const art = await getArticleRepo().findBySlug(slug);
  if (!art || art.status !== "published") return null;
  return art;
}

export async function getRelatedNews(excludeId: string, limit = 3): Promise<Article[]> {
  const [all, newsIds] = await Promise.all([
    getArticleRepo().findAll(),
    getNewsCategoryIds(),
  ]);
  return all
    .filter((a) => a.status === "published" && newsIds.has(a.categoryId) && a.id !== excludeId)
    .sort(compareNewsByPriorityThenDate)
    .slice(0, limit);
}

export async function getFooterIntroLinks(): Promise<
  Array<{ category: ArticleCategory; href: string }>
> {
  const [cats, articles] = await Promise.all([
    getArticleRepo().findAllCategories(),
    getArticleRepo().findAll(),
  ]);
  const introCats = cats
    .filter((c) => c.status === "published" && !c.isNewsRoot && c.parentId === null)
    .sort(compareByPriorityAndRecency);

  return introCats.map((cat) => {
    const firstArt = articles.find(
      (a) => a.status === "published" && a.categoryId === cat.id,
    );
    const slug = firstArt ? firstArt.slug : cat.slug;
    return { category: cat, href: `/gioi-thieu/${slug}` };
  });
}

export async function getIntroArticleBySlug(slug: string): Promise<Article | null> {
  const repo = getArticleRepo();
  const bySlug = await repo.findBySlug(slug);
  if (bySlug && bySlug.status === "published") return bySlug;
  const [cats, all] = await Promise.all([
    repo.findAllCategories(),
    repo.findAll(),
  ]);
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) return null;
  const matched = all.find(
    (a) => a.status === "published" && a.categoryId === cat.id,
  );
  if (!matched) return null;
  return (await repo.findBySlug(matched.slug)) ?? matched;
}

export async function searchArticles(
  query: string,
  locale: Locale = "vi",
): Promise<Article[]> {
  const needle = normalizeVietnameseSearch(query);
  if (!needle) return [];
  const [all, newsIds] = await Promise.all([
    getArticleRepo().findAll(),
    getNewsCategoryIds(),
  ]);
  return all
    .filter((a) => a.status === "published" && newsIds.has(a.categoryId))
    .filter((a) => {
      const title = locale === "en" && a.enData.title ? a.enData.title : a.title;
      const sapo = locale === "en" && a.enData.sapo ? a.enData.sapo : a.sapo;
      return normalizeVietnameseSearch(`${title} ${a.title} ${sapo}`).includes(needle);
    })
    .sort(compareNewsByPriorityThenDate)
    .slice(0, 30);
}

function hasArticleEnContent(enData?: Article["enData"]): boolean {
  if (!enData) return false;
  return Boolean(
    enData.title.trim() ||
      enData.sapo.trim() ||
      enData.contentHtml.trim() ||
      enData.seo.title.trim(),
  );
}

function hasCategoryEnContent(enData?: ArticleCategory["enData"]): boolean {
  if (!enData) return false;
  return Boolean(enData.name.trim() || enData.seo.title.trim());
}

export async function listAllArticlesAdmin(): Promise<Article[]> {
  const all = await getArticleRepo().findAll();
  return [...all].sort(compareNewsByPriorityThenDate);
}

export async function getArticleByIdAdmin(id: string): Promise<Article | null> {
  return getArticleRepo().findById(id);
}

export async function createArticleAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: Article } | { ok: false; error: string; status: 400 | 409 }> {
  const parsed = createArticleInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu bài viết không hợp lệ.", status: 400 };
  }
  const data = parsed.data;
  if (data.imageUrl && !isSafeImageUrl(data.imageUrl)) {
    return { ok: false, error: "Đường dẫn ảnh đại diện không hợp lệ.", status: 400 };
  }
  const slug = toVietnameseSlug(data.slug || data.title);
  if (!slug) {
    return { ok: false, error: "Đường dẫn trang không hợp lệ.", status: 400 };
  }
  const repo = getArticleRepo();
  const conflict = await repo.findBySlug(slug);
  if (conflict) {
    return { ok: false, error: `Đường dẫn "${slug}" đã tồn tại. Vui lòng chọn tiêu đề hoặc đường dẫn khác.`, status: 409 };
  }
  const cat = await repo.findCategoryById(data.categoryId);
  if (!cat) {
    return { ok: false, error: "Chuyên mục không tồn tại.", status: 400 };
  }
  const enData = { ...data.enData, contentHtml: sanitizeHtml(data.enData.contentHtml) };
  const publishedAt = data.publishedAt || new Date().toISOString().slice(0, 10);
  const created = await repo.create({
    ...data,
    slug,
    categoryId: cat.id,
    categorySlug: cat.slug,
    contentHtml: sanitizeHtml(data.contentHtml),
    publishedAt,
    enData,
    enStatus: hasArticleEnContent(enData) ? "legacy_import" : "none",
  });
  return { ok: true, item: created };
}

export async function updateArticleAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: Article } | { ok: false; error: string; status: 400 | 404 | 409 }> {
  const parsed = updateArticleInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.", status: 400 };
  }
  const repo = getArticleRepo();
  const current = await repo.findById(id);
  if (!current) return { ok: false, error: "Không tìm thấy bài viết.", status: 404 };

  const data = parsed.data;
  const patch: Parameters<typeof repo.update>[1] = {};
  if (data.title !== undefined) patch.title = data.title;
  if (data.sapo !== undefined) patch.sapo = data.sapo;
  if (data.contentHtml !== undefined) patch.contentHtml = sanitizeHtml(data.contentHtml);
  if (data.sortOrder !== undefined) patch.sortOrder = data.sortOrder;
  if (data.status !== undefined) patch.status = data.status;
  if (data.publishedAt !== undefined) patch.publishedAt = data.publishedAt;
  if (data.seo !== undefined) patch.seo = data.seo;
  if (data.imageUrl !== undefined) {
    if (data.imageUrl && !isSafeImageUrl(data.imageUrl)) {
      return { ok: false, error: "Đường dẫn ảnh đại diện không hợp lệ.", status: 400 };
    }
    patch.imageUrl = data.imageUrl;
  }
  if (data.slug !== undefined) {
    const cleanSlug = toVietnameseSlug(data.slug || current.title);
    if (!cleanSlug) return { ok: false, error: "Đường dẫn trang không hợp lệ.", status: 400 };
    if (cleanSlug !== current.slug) {
      const conflict = await repo.findBySlug(cleanSlug);
      if (conflict && conflict.id !== id) {
        return { ok: false, error: `Đường dẫn "${cleanSlug}" đã được sử dụng bởi bài viết khác.`, status: 409 };
      }
      patch.slug = cleanSlug;
    }
  }
  if (data.categoryId !== undefined) {
    const cat = await repo.findCategoryById(data.categoryId);
    if (!cat) return { ok: false, error: "Chuyên mục không tồn tại.", status: 400 };
    patch.categoryId = cat.id;
    patch.categorySlug = cat.slug;
  }
  if (data.enData !== undefined) {
    const cleanEn = { ...data.enData, contentHtml: sanitizeHtml(data.enData.contentHtml) };
    patch.enData = cleanEn;
    patch.enStatus = hasArticleEnContent(cleanEn) ? "legacy_import" : "none";
  }

  const updated = await repo.update(id, patch);
  if (!updated) return { ok: false, error: "Không tìm thấy bài viết.", status: 404 };
  return { ok: true, item: updated };
}

export async function deleteArticleAdmin(id: string): Promise<boolean> {
  return getArticleRepo().delete(id);
}

export async function listAllArticleCategoriesAdmin(): Promise<ArticleCategory[]> {
  const all = await getArticleRepo().findAllCategories();
  return [...all].sort((a, b) => {
    const diff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
    return diff !== 0 ? diff : a.name.localeCompare(b.name, "vi");
  });
}

export async function getArticleCategoryByIdAdmin(id: string): Promise<ArticleCategory | null> {
  return getArticleRepo().findCategoryById(id);
}

export async function createArticleCategoryAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: ArticleCategory } | { ok: false; error: string; status: 400 | 409 }> {
  const parsed = createArticleCategoryInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu chuyên mục không hợp lệ.", status: 400 };
  }
  const data = parsed.data;
  const slug = toVietnameseSlug(data.slug || data.name);
  if (!slug) return { ok: false, error: "Đường dẫn trang không hợp lệ.", status: 400 };
  const repo = getArticleRepo();
  const conflict = await repo.findCategoryBySlug(slug);
  if (conflict) {
    return { ok: false, error: `Đường dẫn "${slug}" đã tồn tại.`, status: 409 };
  }
  const created = await repo.createCategory({
    ...data,
    slug,
    parentId: data.parentId || null,
    enStatus: hasCategoryEnContent(data.enData) ? "legacy_import" : "none",
  });
  return { ok: true, item: created };
}

export async function updateArticleCategoryAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: ArticleCategory } | { ok: false; error: string; status: 400 | 404 | 409 }> {
  const parsed = updateArticleCategoryInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.", status: 400 };
  }
  const repo = getArticleRepo();
  const current = await repo.findCategoryById(id);
  if (!current) return { ok: false, error: "Không tìm thấy chuyên mục.", status: 404 };

  const data = parsed.data;
  const patch: Parameters<typeof repo.updateCategory>[1] = {};
  if (data.name !== undefined) patch.name = data.name;
  if (data.isNewsRoot !== undefined) patch.isNewsRoot = data.isNewsRoot;
  if (data.sortOrder !== undefined) patch.sortOrder = data.sortOrder;
  if (data.status !== undefined) patch.status = data.status;
  if (data.seo !== undefined) patch.seo = data.seo;
  if (data.slug !== undefined) {
    const cleanSlug = toVietnameseSlug(data.slug || current.name);
    if (!cleanSlug) return { ok: false, error: "Đường dẫn trang không hợp lệ.", status: 400 };
    if (cleanSlug !== current.slug) {
      const conflict = await repo.findCategoryBySlug(cleanSlug);
      if (conflict && conflict.id !== id) {
        return { ok: false, error: `Đường dẫn "${cleanSlug}" đã được sử dụng.`, status: 409 };
      }
      patch.slug = cleanSlug;
    }
  }
  if (data.parentId !== undefined) {
    const nextParentId = data.parentId || null;
    if (nextParentId === id) {
      return { ok: false, error: "Chuyên mục không thể là chuyên mục cha của chính nó.", status: 400 };
    }
    if (nextParentId) {
      const allCats = await repo.findAllCategories();
      let cursor: string | null = nextParentId;
      const visited = new Set<string>([id]);
      while (cursor) {
        if (visited.has(cursor)) {
          return { ok: false, error: "Không thể chọn chuyên mục con làm chuyên mục cha.", status: 400 };
        }
        visited.add(cursor);
        cursor = allCats.find((c) => c.id === cursor)?.parentId ?? null;
      }
    }
    patch.parentId = nextParentId;
  }
  if (data.enData !== undefined) {
    patch.enData = data.enData;
    patch.enStatus = hasCategoryEnContent(data.enData) ? "legacy_import" : "none";
  }

  const updated = await repo.updateCategory(id, patch);
  if (!updated) return { ok: false, error: "Không tìm thấy chuyên mục.", status: 404 };
  return { ok: true, item: updated };
}

export async function deleteArticleCategoryAdmin(
  id: string,
): Promise<{ ok: true } | { ok: false; error: string; status: 400 | 404 }> {
  if (id === "1") {
    return { ok: false, error: "Không thể xóa chuyên mục gốc Tin tức.", status: 400 };
  }
  const deleted = await getArticleRepo().deleteCategory(id);
  if (!deleted) return { ok: false, error: "Không tìm thấy chuyên mục.", status: 404 };
  return { ok: true };
}

const bulkArticlesActionSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Vui lòng chọn ít nhất 1 bài viết.").max(100),
  action: z.enum(["publish", "draft", "delete"]),
});

export async function bulkActionArticlesAdmin(
  rawInput: unknown,
): Promise<{ ok: true; affected: number } | { ok: false; error: string; status: 400 }> {
  const parsed = bulkArticlesActionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu thao tác hàng loạt không hợp lệ.",
      status: 400,
    };
  }
  const repo = getArticleRepo();
  const uniqueIds = Array.from(new Set(parsed.data.ids));
  let affected = 0;
  for (const id of uniqueIds) {
    if (parsed.data.action === "delete") {
      if (await repo.delete(id)) affected++;
    } else {
      const nextStatus = parsed.data.action === "publish" ? "published" : "draft";
      if (await repo.update(id, { status: nextStatus })) affected++;
    }
  }
  return { ok: true, affected };
}
