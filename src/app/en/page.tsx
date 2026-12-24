import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/features/settings/service";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { HomeView } from "@/components/pages/home-view";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildPageMetadata({
    title:
      settings.seoTitleEn || `${siteConfig.companyNameEn} - ${siteConfig.sloganEn}`,
    description: settings.seoDescriptionEn || siteConfig.descriptionEn,
    keywords: settings.seoKeywordsEn,
    canonical: "/en",
    viPath: "/",
    enPath: "/en",
    locale: "en",
    absoluteTitle: true,
  });
}

export default function EnglishHomePage() {
  return <HomeView locale="en" />;
}
