import { notFound } from "next/navigation";
import { listAllCategoriesAdmin } from "@/features/categories/service";
import {
  getProductByIdAdmin,
  listProductFeaturesAdmin,
} from "@/features/products/service";
import { ProductEditorForm } from "@/components/admin/product-editor-form";

export const dynamic = "force-dynamic";

export default async function EditAdminProductPage({
  params,
}: {
  params: { id: string };
}) {
  const [product, categories, features] = await Promise.all([
    getProductByIdAdmin(params.id),
    listAllCategoriesAdmin(),
    listProductFeaturesAdmin(params.id),
  ]);
  if (!product) notFound();

  return (
    <ProductEditorForm
      initialProduct={product}
      categories={categories}
      featureCount={features.length}
    />
  );
}
