import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getStaticPageBySlug } from "@/features/pages/service";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { ContactView } from "@/components/pages/contact-view";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const contactPage = await getStaticPageBySlug("contact");
  return buildPageMetadata({
    title:
      contactPage?.enData.seo.title || contactPage?.enData.title || "Contact",
    description:
      contactPage?.enData.seo.description || siteConfig.descriptionEn,
    keywords: contactPage?.enData.seo.keywords,
    canonical: "/en/contact",
    viPath: "/lien-he",
    enPath: "/en/contact",
    locale: "en",
  });
}

export default function EnglishContactPage() {
  return <ContactView locale="en" />;
}
