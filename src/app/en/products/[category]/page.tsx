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
  if (!cat) return { title: "Product Category" };
  return buildPageMetadata({
    title: cat.enData.seo.title || cat.enData.name || cat.name,
    description: cat.enData.seo.description || cat.enData.summary || cat.summary,
    keywords: cat.enData.seo.keywords || cat.seo.keywords,
    imageUrl: cat.bannerUrl,
    canonical: `/en/products/${cat.slug}`,
    viPath: `/san-pham/${cat.slug}`,
    enPath: `/en/products/${cat.slug}`,
    locale: "en",
  });
}

export default function EnglishCategoryPage({
  params,
}: {
  params: { category: string };
}) {
  return <CategoryView locale="en" slug={params.category} />;
}
