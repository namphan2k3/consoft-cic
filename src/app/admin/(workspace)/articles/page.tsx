import {
  listAllArticleCategoriesAdmin,
  listAllArticlesAdmin,
} from "@/features/articles/service";
import { ArticlesManager } from "@/components/admin/articles-manager";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams?: { categoryId?: string; tab?: string };
}) {
  const [articles, categories] = await Promise.all([
    listAllArticlesAdmin(),
    listAllArticleCategoriesAdmin(),
  ]);
  return (
    <ArticlesManager
      initialArticles={articles}
      initialCategories={categories}
      initialCategoryFilter={searchParams?.categoryId ?? "all"}
      initialTab={searchParams?.tab === "categories" ? "categories" : "articles"}
    />
  );
}
