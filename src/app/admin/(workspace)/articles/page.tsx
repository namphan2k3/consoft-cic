import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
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
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Tin tức & Chuyên mục"
      />
    );
  }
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
