import type { Metadata } from "next";
import { getIntroArticleBySlug } from "@/features/articles/service";
import { IntroView } from "@/components/pages/intro-view";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const art = await getIntroArticleBySlug(params.slug);
  if (!art) return { title: "About" };
  return {
    title: art.enData.seo.title || art.enData.title || art.title,
    description: art.enData.seo.description || art.enData.sapo,
    alternates: {
      canonical: `/en/about/${params.slug}`,
      languages: {
        vi: `/gioi-thieu/${params.slug}`,
        en: `/en/about/${params.slug}`,
      },
    },
  };
}

export default function EnglishIntroPage({ params }: { params: { slug: string } }) {
  return <IntroView locale="en" slug={params.slug} />;
}
