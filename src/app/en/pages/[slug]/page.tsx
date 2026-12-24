import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStaticPageBySlug } from "@/features/pages/service";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { StaticPageView } from "@/components/pages/static-page-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const page = await getStaticPageBySlug(params.slug);
  if (!page) return { title: "Page not found" };
  return buildPageMetadata({
    title: page.enData.seo.title || page.enData.title || page.title,
    description: page.enData.seo.description || page.seo.description,
    keywords: page.enData.seo.keywords || page.seo.keywords,
    canonical: `/en/pages/${page.slug}`,
    viPath: `/trang/${page.slug}`,
    enPath: `/en/pages/${page.slug}`,
    locale: "en",
  });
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
