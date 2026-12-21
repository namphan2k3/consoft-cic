import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { HomeView } from "@/components/pages/home-view";

export const metadata: Metadata = {
  title: `${siteConfig.companyName} - ${siteConfig.slogan}`,
  description: siteConfig.description,
  alternates: {
    canonical: "/",
    languages: { vi: "/", en: "/en" },
  },
};

export default function HomePage() {
  return <HomeView locale="vi" />;
}
