import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/types";

export function resolveSeoImageUrl(imageUrl?: string | null): string {
  const raw = (imageUrl ?? "").trim();
  if (raw.startsWith("https://") || raw.startsWith("http://")) {
    return raw;
  }
  if (raw.startsWith("/") && !raw.startsWith("//")) {
    return `${siteConfig.url}${raw}`;
  }
  return `${siteConfig.url}${siteConfig.logos.primary}`;
}

export function parseKeywords(raw?: string | null): string[] | undefined {
  if (!raw) return undefined;
  const items = raw
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

export interface BuildPageMetadataInput {
  title: string;
  description?: string | null;
  keywords?: string | null;
  imageUrl?: string | null;
  canonical: string;
  viPath?: string;
  enPath?: string;
  locale: Locale;
  type?: "website" | "article";
  publishedTime?: string | null;
}

export function buildPageMetadata(input: BuildPageMetadataInput): Metadata {
  const description = (input.description ?? "").trim() || siteConfig.description;
  const keywords = parseKeywords(input.keywords);
  const ogImage = resolveSeoImageUrl(input.imageUrl);
  const ogLocale = input.locale === "en" ? "en_US" : "vi_VN";
  const pageUrl = `${siteConfig.url}${input.canonical}`;

  return {
    title: input.title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: input.canonical,
      ...(input.viPath || input.enPath
        ? {
            languages: {
              ...(input.viPath ? { vi: input.viPath } : {}),
              ...(input.enPath ? { en: input.enPath } : {}),
            },
          }
        : {}),
    },
    openGraph: {
      title: input.title,
      description,
      url: pageUrl,
      siteName: siteConfig.name,
      locale: ogLocale,
      type: input.type ?? "website",
      images: [{ url: ogImage, alt: input.title }],
      ...(input.type === "article" && input.publishedTime
        ? { publishedTime: input.publishedTime }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteConfig.companyName,
      alternateName: siteConfig.shortName,
      url: siteConfig.url,
      logo: resolveSeoImageUrl(siteConfig.logos.primary),
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: siteConfig.contact.hotline,
          email: siteConfig.contact.email,
          contactType: "customer service",
          areaServed: "VN",
          availableLanguage: ["Vietnamese", "English"],
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteConfig.url}/tim-kiem?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path}`,
    })),
  };
}

export function buildArticleJsonLd(input: {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  path: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: (input.description ?? "").trim() || siteConfig.description,
    image: [resolveSeoImageUrl(input.imageUrl)],
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteConfig.url}${input.path}`,
    },
    ...(input.publishedAt ? { datePublished: input.publishedAt } : {}),
    ...(input.updatedAt || input.publishedAt
      ? { dateModified: input.updatedAt || input.publishedAt }
      : {}),
    publisher: {
      "@type": "Organization",
      name: siteConfig.companyName,
      logo: {
        "@type": "ImageObject",
        url: resolveSeoImageUrl(siteConfig.logos.primary),
      },
    },
  };
}

export function buildProductJsonLd(input: {
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: input.name,
    applicationCategory: "EngineeringSoftware",
    description: (input.description ?? "").trim() || siteConfig.description,
    image: resolveSeoImageUrl(input.imageUrl),
    url: `${siteConfig.url}${input.path}`,
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: siteConfig.companyName,
      },
    },
  };
}
