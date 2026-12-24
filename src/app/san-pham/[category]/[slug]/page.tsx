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
  if (!detail) return { title: "Sản phẩm" };
  const p = detail.product;
  return buildPageMetadata({
    title: p.seo.title || p.name,
    description: p.seo.description || p.shortFeature,
    keywords: p.seo.keywords,
    imageUrl: p.bannerUrl || p.imageUrl,
    canonical: `/san-pham/${p.categorySlug}/${p.slug}`,
    viPath: `/san-pham/${p.categorySlug}/${p.slug}`,
    enPath: `/en/products/${p.categorySlug}/${p.slug}`,
    locale: "vi",
  });
}

export default function ProductDetailPage({
  params,
}: {
  params: { category: string; slug: string };
}) {
  return <ProductDetailView locale="vi" slug={params.slug} />;
}
