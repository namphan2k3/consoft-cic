import type { Metadata } from "next";
import { getProductDetailWithFeatures } from "@/features/products/service";
import { ProductDetailView } from "@/components/pages/product-detail-view";

export async function generateMetadata({
  params,
}: {
  params: { category: string; slug: string };
}): Promise<Metadata> {
  const detail = await getProductDetailWithFeatures(params.slug);
  if (!detail) return { title: "Sản phẩm" };
  const p = detail.product;
  return {
    title: p.seo.title || p.name,
    description: p.seo.description || p.shortFeature,
    alternates: {
      canonical: `/san-pham/${p.categorySlug}/${p.slug}`,
      languages: {
        vi: `/san-pham/${p.categorySlug}/${p.slug}`,
        en: `/en/products/${p.categorySlug}/${p.slug}`,
      },
    },
  };
}

export default function ProductDetailPage({
  params,
}: {
  params: { category: string; slug: string };
}) {
  return <ProductDetailView locale="vi" slug={params.slug} />;
}
