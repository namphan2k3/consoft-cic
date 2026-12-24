import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
} from "@/lib/seo-metadata";
import { computeStaggerDelay } from "@/lib/motion";
import type { Locale } from "@/lib/types";
import { getProductDetailWithFeatures } from "@/features/products/service";
import { getInnerBanner } from "@/features/banners/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { PageBanner } from "@/components/ui/page-banner";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { ProductDetailTabs } from "@/components/sections/product-detail-tabs";

export async function ProductDetailView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const [detail, innerBanner] = await Promise.all([
    getProductDetailWithFeatures(slug),
    getInnerBanner(),
  ]);
  if (!detail) notFound();

  const { product, features, related } = detail;
  const name =
    locale === "en" && product.enData.name ? product.enData.name : product.name;
  const productsBase = locale === "en" ? "/en/products" : "/san-pham";
  const productPath = `${productsBase}/${product.categorySlug}/${product.slug}`;

  const jsonLd = [
    buildProductJsonLd({
      name,
      description:
        locale === "en"
          ? product.enData.seo.description || product.enData.shortFeature || product.shortFeature
          : product.seo.description || product.shortFeature,
      imageUrl: product.bannerUrl || product.imageUrl,
      path: productPath,
    }),
    buildBreadcrumbJsonLd([
      { name: locale === "en" ? "Home" : "Trang chủ", path: locale === "en" ? "/en" : "/" },
      { name: locale === "en" ? "Products" : "Sản phẩm", path: productsBase },
      { name, path: productPath },
    ]),
  ];

  return (
    <StorefrontShell locale={locale}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBanner
        imageUrl={product.bannerUrl || innerBanner?.imageUrl || ""}
        title={name}
        showTitle={!product.bannerUrl}
      />

      <ProductDetailTabs locale={locale} product={product} features={features} />

      {related.length > 0 && (
        <section className="border-t border-line bg-surface-soft py-12">
          <div className="wrap">
            <h2 className="mb-8 border-l-4 border-brand-primary pl-3 text-[22px] font-bold uppercase text-brand-navy">
              {locale === "en" ? "Related Products" : "Sản phẩm cùng danh mục"}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, idx) => {
                const itemName =
                  locale === "en" && item.enData.name ? item.enData.name : item.name;
                const href = `${productsBase}/${item.categorySlug}/${item.slug}`;
                return (
                  <ScrollReveal
                    key={item.id}
                    delayMs={computeStaggerDelay(idx, 3, 55)}
                    className="h-full"
                  >
                    <Link
                      href={href}
                      className="group flex h-full flex-col border border-t-[3px] border-line border-t-transparent bg-white p-4 transition-all duration-200 hover:-translate-y-1 hover:border-t-brand-primary hover:shadow-card"
                    >
                      <div className="relative flex h-[150px] items-center justify-center bg-white">
                        {item.imageUrl && (
                          <Image
                            src={item.imageUrl}
                            alt={itemName}
                            fill
                            unoptimized
                            className="object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                        )}
                      </div>
                      <p className="mt-3 text-center text-[14px] font-bold text-brand-navy group-hover:text-brand-primary">
                        {itemName}
                      </p>
                    </Link>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </StorefrontShell>
  );
}
