import { notFound } from "next/navigation";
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
  const [category, categories] = await Promise.all([
    getCategoryByIdAdmin(params.id),
    listAllCategoriesAdmin(),
  ]);
  if (!category) notFound();

  return (
    <CategoryEditorForm initialCategory={category} allCategories={categories} />
  );
}
