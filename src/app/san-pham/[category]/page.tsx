import type { Metadata } from "next";
import { getCategoryBySlug } from "@/features/categories/service";
import { CategoryView } from "@/components/pages/category-view";

export async function generateMetadata({
  params,
}: {
  params: { category: string };
}): Promise<Metadata> {
  const cat = await getCategoryBySlug(params.category);
  if (!cat) return { title: "Danh mục sản phẩm" };
  return {
    title: cat.seo.title || cat.name,
    description: cat.seo.description || cat.summary,
    alternates: {
      canonical: `/san-pham/${cat.slug}`,
      languages: {
        vi: `/san-pham/${cat.slug}`,
        en: `/en/products/${cat.slug}`,
      },
    },
  };
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  return <CategoryView locale="vi" slug={params.category} />;
}
