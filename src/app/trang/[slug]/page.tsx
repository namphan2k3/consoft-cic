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
  if (!page) return { title: "Không tìm thấy trang" };
  return buildPageMetadata({
    title: page.seo.title || page.title,
    description: page.seo.description,
    keywords: page.seo.keywords,
    canonical: `/trang/${page.slug}`,
    viPath: `/trang/${page.slug}`,
    enPath: `/en/pages/${page.slug}`,
    locale: "vi",
  });
}

export default async function DynamicStaticPageVi({
  params,
}: {
  params: { slug: string };
}) {
  const page = await getStaticPageBySlug(params.slug);
  if (!page) notFound();
  return <StaticPageView locale="vi" page={page} />;
}
