import type { Metadata } from "next";
import { getIntroArticleBySlug } from "@/features/articles/service";
import { IntroView } from "@/components/pages/intro-view";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const art = await getIntroArticleBySlug(params.slug);
  if (!art) return { title: "Giới thiệu" };
  return {
    title: art.seo.title || art.title,
    description: art.seo.description || art.sapo,
    alternates: {
      canonical: `/gioi-thieu/${params.slug}`,
      languages: {
        vi: `/gioi-thieu/${params.slug}`,
        en: `/en/about/${params.slug}`,
      },
    },
  };
}

export default function IntroPage({ params }: { params: { slug: string } }) {
  return <IntroView locale="vi" slug={params.slug} />;
}
