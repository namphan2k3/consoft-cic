import type { Metadata } from "next";
import { getProductDetailWithFeatures } from "@/features/products/service";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { ProductDetailView } from "@/components/pages/product-detail-view";

export async function generateMetadata({
  params,
}: {
  params: { category: string; slug: string };
}): Promise<Metadata> {
  const detail = await getProductDetailWithFeatures(params.slug);
  if (!detail) return { title: "Product" };
  const p = detail.product;
  return buildPageMetadata({
    title: p.enData.seo.title || p.enData.name || p.name,
    description: p.enData.seo.description || p.enData.shortFeature || p.shortFeature,
    keywords: p.enData.seo.keywords || p.seo.keywords,
    imageUrl: p.bannerUrl || p.imageUrl,
    canonical: `/en/products/${p.categorySlug}/${p.slug}`,
    viPath: `/san-pham/${p.categorySlug}/${p.slug}`,
    enPath: `/en/products/${p.categorySlug}/${p.slug}`,
    locale: "en",
  });
}

export default function EnglishProductDetailPage({
  params,
}: {
  params: { category: string; slug: string };
}) {
  return <ProductDetailView locale="en" slug={params.slug} />;
}
