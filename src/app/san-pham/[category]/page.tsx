import type { Metadata } from "next";
import { getCategoryBySlug } from "@/features/categories/service";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { CategoryView } from "@/components/pages/category-view";

export async function generateMetadata({
  params,
}: {
  params: { category: string };
}): Promise<Metadata> {
  const cat = await getCategoryBySlug(params.category);
  if (!cat) return { title: "Danh mục sản phẩm" };
  return buildPageMetadata({
    title: cat.seo.title || cat.name,
    description: cat.seo.description || cat.summary,
    keywords: cat.seo.keywords,
    imageUrl: cat.bannerUrl,
    canonical: `/san-pham/${cat.slug}`,
    viPath: `/san-pham/${cat.slug}`,
    enPath: `/en/products/${cat.slug}`,
    locale: "vi",
  });
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  return <CategoryView locale="vi" slug={params.category} />;
}
