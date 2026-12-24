import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { computeStaggerDelay } from "@/lib/motion";
import type { Locale } from "@/lib/types";
import { getUiText } from "@/lib/i18n";
import { getRootCategories } from "@/features/categories/service";
import { getInnerBanner } from "@/features/banners/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { PageBanner } from "@/components/ui/page-banner";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export async function ProductsHubView({ locale }: { locale: Locale }) {
  const [roots, innerBanner] = await Promise.all([
    getRootCategories(),
    getInnerBanner(),
  ]);
  const t = getUiText(locale);
  const productsBase = locale === "en" ? "/en/products" : "/san-pham";

  return (
    <StorefrontShell locale={locale}>
      <PageBanner
        imageUrl={innerBanner?.imageUrl ?? ""}
        title={t.products}
      />
      <section className="wrap py-12">
        <h2 className="mb-8 border-l-4 border-brand-primary pl-3 text-[28px] font-bold text-brand-navy">
          {t.categories}
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {roots.map((cat, idx) => {
            const name = locale === "en" && cat.enData.name ? cat.enData.name : cat.name;
            const summary =
              locale === "en" && cat.enData.summary ? cat.enData.summary : cat.summary;
            return (
              <ScrollReveal
                key={cat.id}
                delayMs={computeStaggerDelay(idx, 3, 55)}
                className="h-full"
              >
                <Link
                  href={`${productsBase}/${cat.slug}`}
                  className="group flex h-full flex-col border border-t-[3px] border-line border-t-brand-primary bg-white p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-card"
                >
                  <h3 className="text-heading-card text-brand-navy group-hover:text-brand-primary">
                    {name}
                  </h3>
                  {summary && (
                    <p className="mt-2 line-clamp-3 text-body-sub text-ink-body">
                      {summary}
                    </p>
                  )}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-link-cic">
                    <span>{t.viewDetail}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                  </span>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>
    </StorefrontShell>
  );
}
