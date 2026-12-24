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
  if (!art) return { title: "Tin tức" };
  return buildPageMetadata({
    title: art.seo.title || art.title,
    description: art.seo.description || art.sapo,
    keywords: art.seo.keywords,
    imageUrl: art.imageUrl,
    canonical: `/tin-tuc/${art.slug}`,
    viPath: `/tin-tuc/${art.slug}`,
    enPath: `/en/news/${art.slug}`,
    locale: "vi",
    type: "article",
    publishedTime: art.publishedAt || undefined,
  });
}

export default function NewsDetailPage({ params }: { params: { slug: string } }) {
  return <NewsDetailView locale="vi" slug={params.slug} />;
}
