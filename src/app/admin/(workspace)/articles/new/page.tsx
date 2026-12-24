import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listAllArticleCategoriesAdmin } from "@/features/articles/service";
import { ArticleEditorForm } from "@/components/admin/article-editor-form";

export const dynamic = "force-dynamic";

export default async function NewAdminArticlePage() {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Thêm bài viết mới"
      />
    );
  }
  const categories = await listAllArticleCategoriesAdmin();
  return <ArticleEditorForm categories={categories} />;
}
