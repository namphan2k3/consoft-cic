import type { Metadata } from "next";
import { getProductDetailWithFeatures } from "@/features/products/service";
import { ProductDetailView } from "@/components/pages/product-detail-view";

export async function generateMetadata({
  params,
}: {
  params: { category: string; slug: string };
}): Promise<Metadata> {
  const detail = await getProductDetailWithFeatures(params.slug);
  if (!detail) return { title: "Product" };
  const p = detail.product;
  return {
    title: p.enData.seo.title || p.enData.name || p.name,
    description: p.enData.seo.description || p.enData.shortFeature || p.shortFeature,
    alternates: {
      canonical: `/en/products/${p.categorySlug}/${p.slug}`,
      languages: {
        vi: `/san-pham/${p.categorySlug}/${p.slug}`,
        en: `/en/products/${p.categorySlug}/${p.slug}`,
      },
    },
  };
}

export default function EnglishProductDetailPage({
  params,
}: {
  params: { category: string; slug: string };
}) {
  return <ProductDetailView locale="en" slug={params.slug} />;
}
