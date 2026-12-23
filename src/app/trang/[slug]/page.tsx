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
  if (!page) return { title: "Không tìm thấy trang" };
  return {
    title: page.seo.title || page.title,
    description: page.seo.description || undefined,
    keywords: page.seo.keywords || undefined,
    alternates: {
      canonical: `/trang/${page.slug}`,
      languages: {
        vi: `/trang/${page.slug}`,
        en: `/en/pages/${page.slug}`,
      },
    },
  };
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
