import Image from "next/image";
import Link from "next/link";
import { getUiText } from "@/lib/i18n";
import { computeStaggerDelay } from "@/lib/motion";
import type { Locale } from "@/lib/types";
import type { Product } from "@/features/products/schema";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface FeaturedProductsGridProps {
  locale: Locale;
  products: Product[];
}

export function FeaturedProductsGrid({
  locale,
  products,
}: FeaturedProductsGridProps) {
  const t = getUiText(locale);
  const productsBase = locale === "en" ? "/en/products" : "/san-pham";

  return (
    <section className="bg-surface-soft py-14">
      <div className="wrap">
        <ScrollReveal className="mb-10 text-center">
          <h2 className="text-[28px] font-normal uppercase tracking-[0.04em] text-brand-navy sm:text-[34px]">
            {t.featuredProducts}
          </h2>
          <p className="mt-2 text-[18px] font-normal text-ink-body sm:text-[24px]">
            {t.featuredSubtitle}
          </p>
        </ScrollReveal>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, idx) => {
            const name = locale === "en" && p.enData.name ? p.enData.name : p.name;
            const shortDesc =
              locale === "en" && p.enData.shortFeature
                ? p.enData.shortFeature
                : p.shortFeature;
            const href = `${productsBase}/${p.categorySlug}/${p.slug}`;
            return (
              <ScrollReveal
                key={p.id}
                delayMs={computeStaggerDelay(idx, 3, 55)}
                className="h-full"
              >
                <article
                  className="group flex h-full flex-col border border-t-[3px] border-line border-t-transparent bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-t-brand-primary hover:shadow-card"
                >
                <Link
                  href={href}
                  className="relative flex h-[180px] w-full items-center justify-center overflow-hidden bg-white"
                >
                  {p.imageUrl && (
                    <Image
                      src={p.imageUrl}
                      alt={name}
                      fill
                      unoptimized
                      className="object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  )}
                </Link>
                <h3 className="mt-4 text-center text-[15px] leading-relaxed text-brand-navy">
                  <Link
                    href={href}
                    className="font-bold text-brand-navy transition-colors hover:text-brand-primary"
                  >
                    {name}
                  </Link>
                  {shortDesc && (
                    <span className="font-normal text-ink-body">
                      {" "}
                      - {shortDesc.length > 130 ? `${shortDesc.slice(0, 130)}…` : shortDesc}
                    </span>
                  )}
                </h3>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
