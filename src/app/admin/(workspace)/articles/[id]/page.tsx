import { notFound } from "next/navigation";
import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import {
  getArticleByIdAdmin,
  listAllArticleCategoriesAdmin,
} from "@/features/articles/service";
import { ArticleEditorForm } from "@/components/admin/article-editor-form";

export const dynamic = "force-dynamic";

export default async function EditAdminArticlePage({
  params,
}: {
  params: { id: string };
}) {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Chỉnh sửa bài viết"
      />
    );
  }
  const [article, categories] = await Promise.all([
    getArticleByIdAdmin(params.id),
    listAllArticleCategoriesAdmin(),
  ]);
  if (!article) notFound();

  return <ArticleEditorForm initialArticle={article} categories={categories} />;
}
