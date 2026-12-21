import type { Metadata } from "next";
import { getCategoryBySlug } from "@/features/categories/service";
import { CategoryView } from "@/components/pages/category-view";

export async function generateMetadata({
  params,
}: {
  params: { category: string };
}): Promise<Metadata> {
  const cat = await getCategoryBySlug(params.category);
  if (!cat) return { title: "Product Category" };
  return {
    title: cat.enData.seo.title || cat.enData.name || cat.name,
    description: cat.enData.seo.description || cat.enData.summary,
    alternates: {
      canonical: `/en/products/${cat.slug}`,
      languages: {
        vi: `/san-pham/${cat.slug}`,
        en: `/en/products/${cat.slug}`,
      },
    },
  };
}

export default function EnglishCategoryPage({
  params,
}: {
  params: { category: string };
}) {
  return <CategoryView locale="en" slug={params.category} />;
}
