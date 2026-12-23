import "server-only";
import { getArticleRepo } from "@/lib/repo-factory";
import { toVietnameseSlug } from "@/lib/slug";
import type { DependencyLinkItem } from "@/features/categories/service";
import {
  createArticleCategoryInputSchema,
  updateArticleCategoryInputSchema,
  type ArticleCategory,
} from "./schema";

export interface ArticleCategoryDependencies {
  children: DependencyLinkItem[];
  articles: DependencyLinkItem[];
}

function hasCategoryEnContent(enData?: ArticleCategory["enData"]): boolean {
  if (!enData) return false;
  return Boolean(enData.name.trim() || enData.seo.title.trim());
}

/**
 * Returns IDs of all published article categories whose ancestor chain is also published.
 */
export async function getActiveArticleCategoryIdSet(): Promise<Set<string>> {
  const all = await getArticleRepo().findAllCategories();
  const byId = new Map(all.map((c) => [c.id, c]));
  const active = new Set<string>();

  for (const cat of all) {
    if (cat.status !== "published") continue;
    let cursor: ArticleCategory | undefined = cat;
    const visited = new Set<string>();
    let ok = true;
    while (cursor) {
      if (visited.has(cursor.id)) {
        ok = false;
        break;
      }
      visited.add(cursor.id);
      if (cursor.status !== "published") {
        ok = false;
        break;
      }
      cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
    }
    if (ok) active.add(cat.id);
  }
  return active;
}

export async function getArticleCategoryDependenciesAdmin(
  id: string,
): Promise<ArticleCategoryDependencies> {
  const repo = getArticleRepo();
  const [allCats, allArticles] = await Promise.all([
    repo.findAllCategories(),
    repo.findAll(),
  ]);
  const children = allCats
    .filter((c) => c.parentId === id)
    .sort((a, b) => a.name.localeCompare(b.name, "vi"))
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      href: "/admin/articles?tab=categories",
    }));
  const articles = allArticles
    .filter((a) => a.categoryId === id)
    .sort((a, b) => a.title.localeCompare(b.title, "vi"))
    .map((a) => ({
      id: a.id,
      name: a.title,
      slug: a.slug,
      href: `/admin/articles/${a.id}`,
    }));
  return { children, articles };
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
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu chuyên mục không hợp lệ.",
      status: 400,
    };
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
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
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

  // Sync category_slug onto directly linked articles when category slug changes
  if (patch.slug && patch.slug !== current.slug) {
    const allArticles = await repo.findAll();
    const linked = allArticles.filter((a) => a.categoryId === id);
    for (const a of linked) {
      await repo.update(a.id, { categorySlug: patch.slug });
    }
  }

  return { ok: true, item: updated };
}

export async function deleteArticleCategoryAdmin(
  id: string,
): Promise<
  | { ok: true }
  | { ok: false; error: string; status: 400 | 404 }
  | { ok: false; error: string; status: 409; dependencies: ArticleCategoryDependencies }
> {
  if (id === "1") {
    return { ok: false, error: "Không thể xóa chuyên mục gốc Tin tức.", status: 400 };
  }
  const repo = getArticleRepo();
  const existing = await repo.findCategoryById(id);
  if (!existing) {
    return { ok: false, error: "Không tìm thấy chuyên mục.", status: 404 };
  }

  const dependencies = await getArticleCategoryDependenciesAdmin(id);
  if (dependencies.children.length > 0 || dependencies.articles.length > 0) {
    const parts: string[] = [];
    if (dependencies.children.length > 0) {
      parts.push(`${dependencies.children.length} chuyên mục con`);
    }
    if (dependencies.articles.length > 0) {
      parts.push(`${dependencies.articles.length} bài viết`);
    }
    return {
      ok: false,
      status: 409,
      error: `Không thể xóa vì chuyên mục đang liên kết với ${parts.join(" và ")}. Vui lòng gỡ liên kết trước.`,
      dependencies,
    };
  }

  await repo.deleteCategory(id);
  return { ok: true };
}
