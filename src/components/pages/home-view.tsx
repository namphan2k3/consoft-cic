import { siteConfig } from "@/config/site";
import { buildOrganizationJsonLd } from "@/lib/seo-metadata";
import type { Locale } from "@/lib/types";
import { getHeroSlides } from "@/features/banners/service";
import { getFeaturedHomeProducts } from "@/features/products/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { HeroSlider } from "@/components/sections/hero-slider";
import { FeaturedProductsGrid } from "@/components/sections/featured-products-grid";

export async function HomeView({ locale }: { locale: Locale }) {
  const [slides, featured] = await Promise.all([
    getHeroSlides(),
    getFeaturedHomeProducts(6),
  ]);
  const jsonLd = buildOrganizationJsonLd();

  return (
    <StorefrontShell locale={locale}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="sr-only">
        {locale === "en" ? siteConfig.companyNameEn : siteConfig.companyName}
      </h1>
      <HeroSlider locale={locale} slides={slides} />
      <FeaturedProductsGrid locale={locale} products={featured} />
    </StorefrontShell>
  );
}
