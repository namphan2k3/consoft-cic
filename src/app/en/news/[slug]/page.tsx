import type { Metadata } from "next";
import { getArticleBySlug } from "@/features/articles/service";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { NewsDetailView } from "@/components/pages/news-detail-view";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const art = await getArticleBySlug(params.slug);
  if (!art) return { title: "News" };
  return buildPageMetadata({
    title: art.enData.seo.title || art.enData.title || art.title,
    description: art.enData.seo.description || art.enData.sapo || art.sapo,
    keywords: art.enData.seo.keywords || art.seo.keywords,
    imageUrl: art.imageUrl,
    canonical: `/en/news/${art.slug}`,
    viPath: `/tin-tuc/${art.slug}`,
    enPath: `/en/news/${art.slug}`,
    locale: "en",
    type: "article",
    publishedTime: art.publishedAt || undefined,
  });
}

export default function EnglishNewsDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  return <NewsDetailView locale="en" slug={params.slug} />;
}
