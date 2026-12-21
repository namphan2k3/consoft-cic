import type { Metadata } from "next";
import { getArticleBySlug } from "@/features/articles/service";
import { NewsDetailView } from "@/components/pages/news-detail-view";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const art = await getArticleBySlug(params.slug);
  if (!art) return { title: "News" };
  return {
    title: art.enData.seo.title || art.enData.title || art.title,
    description: art.enData.seo.description || art.enData.sapo || art.sapo,
    alternates: {
      canonical: `/en/news/${art.slug}`,
      languages: {
        vi: `/tin-tuc/${art.slug}`,
        en: `/en/news/${art.slug}`,
      },
    },
  };
}

export default function EnglishNewsDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  return <NewsDetailView locale="en" slug={params.slug} />;
}
