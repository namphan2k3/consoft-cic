import { notFound } from "next/navigation";
import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import {
  getProductByIdAdmin,
  listProductFeaturesAdmin,
} from "@/features/products/service";
import { ProductFeaturesPage } from "@/components/admin/product-features-page";

export const dynamic = "force-dynamic";

export default async function AdminProductFeaturesRoute({
  params,
}: {
  params: { id: string };
}) {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Tính năng sản phẩm"
      />
    );
  }
  const [product, features] = await Promise.all([
    getProductByIdAdmin(params.id),
    listProductFeaturesAdmin(params.id),
  ]);
  if (!product) notFound();

  return <ProductFeaturesPage product={product} initialFeatures={features} />;
}
