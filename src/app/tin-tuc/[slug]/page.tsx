import type { Metadata } from "next";
import { getArticleBySlug } from "@/features/articles/service";
import { NewsDetailView } from "@/components/pages/news-detail-view";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const art = await getArticleBySlug(params.slug);
  if (!art) return { title: "Tin tức" };
  return {
    title: art.seo.title || art.title,
    description: art.seo.description || art.sapo,
    alternates: {
      canonical: `/tin-tuc/${art.slug}`,
      languages: {
        vi: `/tin-tuc/${art.slug}`,
        en: `/en/news/${art.slug}`,
      },
    },
  };
}

export default function NewsDetailPage({ params }: { params: { slug: string } }) {
  return <NewsDetailView locale="vi" slug={params.slug} />;
}
