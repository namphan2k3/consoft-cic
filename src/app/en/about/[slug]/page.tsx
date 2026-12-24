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
  if (!art) return { title: "About" };
  return buildPageMetadata({
    title: art.enData.seo.title || art.enData.title || art.title,
    description: art.enData.seo.description || art.enData.sapo || art.sapo,
    keywords: art.enData.seo.keywords || art.seo.keywords,
    imageUrl: art.imageUrl,
    canonical: `/en/about/${params.slug}`,
    viPath: `/gioi-thieu/${params.slug}`,
    enPath: `/en/about/${params.slug}`,
    locale: "en",
  });
}

export default function EnglishIntroPage({ params }: { params: { slug: string } }) {
  return <IntroView locale="en" slug={params.slug} />;
}
