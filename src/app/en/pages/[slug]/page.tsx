import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStaticPageBySlug } from "@/features/pages/service";
import { StaticPageView } from "@/components/pages/static-page-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const page = await getStaticPageBySlug(params.slug);
  if (!page) return { title: "Page not found" };
  const title = page.enData.seo.title || page.enData.title || page.title;
  return {
    title,
    description: page.enData.seo.description || page.seo.description || undefined,
    keywords: page.enData.seo.keywords || page.seo.keywords || undefined,
    alternates: {
      canonical: `/en/pages/${page.slug}`,
      languages: {
        vi: `/trang/${page.slug}`,
        en: `/en/pages/${page.slug}`,
      },
    },
  };
}

export default async function DynamicStaticPageEn({
  params,
}: {
  params: { slug: string };
}) {
  const page = await getStaticPageBySlug(params.slug);
  if (!page) notFound();
  return <StaticPageView locale="en" page={page} />;
}
