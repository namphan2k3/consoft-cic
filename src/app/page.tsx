import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/features/settings/service";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { HomeView } from "@/components/pages/home-view";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildPageMetadata({
    title: settings.seoTitle || `${siteConfig.companyName} - ${siteConfig.slogan}`,
    description: settings.seoDescription || siteConfig.description,
    keywords: settings.seoKeywords,
    canonical: "/",
    viPath: "/",
    enPath: "/en",
    locale: "vi",
    absoluteTitle: true,
  });
}

export default function HomePage() {
  return <HomeView locale="vi" />;
}
