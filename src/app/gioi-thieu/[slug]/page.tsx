import type { Metadata } from "next";
import { getIntroArticleBySlug } from "@/features/articles/service";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { IntroView } from "@/components/pages/intro-view";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const art = await getIntroArticleBySlug(params.slug);
  if (!art) return { title: "Giới thiệu" };
  return buildPageMetadata({
    title: art.seo.title || art.title,
    description: art.seo.description || art.sapo,
    keywords: art.seo.keywords,
    imageUrl: art.imageUrl,
    canonical: `/gioi-thieu/${params.slug}`,
    viPath: `/gioi-thieu/${params.slug}`,
    enPath: `/en/about/${params.slug}`,
    locale: "vi",
  });
}

export default function IntroPage({ params }: { params: { slug: string } }) {
  return <IntroView locale="vi" slug={params.slug} />;
}
