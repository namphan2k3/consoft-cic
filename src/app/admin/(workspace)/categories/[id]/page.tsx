import { notFound } from "next/navigation";
import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import {
  getCategoryByIdAdmin,
  listAllCategoriesAdmin,
} from "@/features/categories/service";
import { CategoryEditorForm } from "@/components/admin/category-editor-form";

export const dynamic = "force-dynamic";

export default async function EditAdminCategoryPage({
  params,
}: {
  params: { id: string };
}) {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Chỉnh sửa danh mục phần mềm"
      />
    );
  }
  const [category, categories] = await Promise.all([
    getCategoryByIdAdmin(params.id),
    listAllCategoriesAdmin(),
  ]);
  if (!category) notFound();

  return (
    <CategoryEditorForm initialCategory={category} allCategories={categories} />
  );
}
