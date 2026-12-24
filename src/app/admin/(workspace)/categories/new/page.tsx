import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listAllCategoriesAdmin } from "@/features/categories/service";
import { CategoryEditorForm } from "@/components/admin/category-editor-form";

export const dynamic = "force-dynamic";

export default async function NewAdminCategoryPage() {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Thêm danh mục phần mềm"
      />
    );
  }
  const categories = await listAllCategoriesAdmin();
  return <CategoryEditorForm allCategories={categories} />;
}
