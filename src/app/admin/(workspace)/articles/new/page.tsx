import { listAllArticleCategoriesAdmin } from "@/features/articles/service";
import { ArticleEditorForm } from "@/components/admin/article-editor-form";

export const dynamic = "force-dynamic";

export default async function NewAdminArticlePage() {
  const categories = await listAllArticleCategoriesAdmin();
  return <ArticleEditorForm categories={categories} />;
}
