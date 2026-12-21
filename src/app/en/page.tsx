import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { HomeView } from "@/components/pages/home-view";

export const metadata: Metadata = {
  title: `${siteConfig.companyNameEn} - ${siteConfig.sloganEn}`,
  description: siteConfig.descriptionEn,
  alternates: { canonical: "/en", languages: { vi: "/", en: "/en" } },
};

export default function EnglishHomePage() {
  return <HomeView locale="en" />;
}
