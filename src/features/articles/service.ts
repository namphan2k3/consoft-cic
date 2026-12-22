import "server-only";
import {
  compareByPriorityAndRecency,
  normalizeVietnameseSearch,
  type Locale,
} from "@/lib/types";
import { getArticleRepo } from "@/lib/repo-factory";
import type { Article, ArticleCategory } from "./schema";

export async function listNews(
  page = 1,
  pageSize = 12,
): Promise<{ items: Article[]; total: number; totalPages: number; page: number }> {
  const all = await getArticleRepo().findAll();
  const news = all
    .filter((a) => a.status === "published" && a.categoryId === "1")
    .sort((a, b) => (b.legacyId ?? 0) - (a.legacyId ?? 0));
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
  const all = await getArticleRepo().findAll();
  return all
    .filter((a) => a.status === "published" && a.categoryId === "1" && a.id !== excludeId)
    .sort((a, b) => (b.legacyId ?? 0) - (a.legacyId ?? 0))
    .slice(0, limit);
}

/**
 * Exact 5 footer "Giới thiệu" links from live `consoft.vn` (`categories.id <> 1`).
 */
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
  const all = await getArticleRepo().findAll();
  return all
    .filter((a) => a.status === "published" && a.categoryId === "1")
    .filter((a) => {
      const title = locale === "en" && a.enData.title ? a.enData.title : a.title;
      const sapo = locale === "en" && a.enData.sapo ? a.enData.sapo : a.sapo;
      return normalizeVietnameseSearch(`${title} ${a.title} ${sapo}`).includes(needle);
    })
    .slice(0, 30);
}
