import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getStaticPageBySlug } from "@/features/pages/service";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { ContactView } from "@/components/pages/contact-view";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const contactPage = await getStaticPageBySlug("contact");
  return buildPageMetadata({
    title: contactPage?.seo.title || contactPage?.title || "Liên hệ",
    description: contactPage?.seo.description || siteConfig.description,
    keywords: contactPage?.seo.keywords,
    canonical: "/lien-he",
    viPath: "/lien-he",
    enPath: "/en/contact",
    locale: "vi",
  });
}

export default function ContactPage() {
  return <ContactView locale="vi" />;
}
