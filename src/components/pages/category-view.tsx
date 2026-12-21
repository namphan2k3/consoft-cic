import { notFound } from "next/navigation";
import type { Locale } from "@/lib/types";
import { getCategoryBySlug } from "@/features/categories/service";
import { listProductsByCategoryId } from "@/features/products/service";
import { getInnerBanner } from "@/features/banners/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { PageBanner } from "@/components/ui/page-banner";
import { SafeHtml } from "@/components/ui/safe-html";
import { CategoryProductGrid } from "@/components/sections/category-product-grid";

export async function CategoryView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const [category, innerBanner] = await Promise.all([
    getCategoryBySlug(slug),
    getInnerBanner(),
  ]);
  if (!category) notFound();

  const products = await listProductsByCategoryId(category.id);
  const name =
    locale === "en" && category.enData.name ? category.enData.name : category.name;
  const descHtml =
    locale === "en" && category.enData.descriptionHtml
      ? category.enData.descriptionHtml
      : category.descriptionHtml;

  return (
    <StorefrontShell locale={locale}>
      <PageBanner
        imageUrl={category.bannerUrl || innerBanner?.imageUrl || ""}
        title={name}
        showTitle={!category.bannerUrl}
      />
      <section className="wrap py-12">
        <h1 className="mb-6 border-l-4 border-brand-primary pl-3 text-[28px] font-bold text-brand-navy sm:text-[32px]">
          {name}
        </h1>
        {descHtml && (
          <div className="mb-8">
            <SafeHtml html={descHtml} />
          </div>
        )}
        <CategoryProductGrid locale={locale} products={products} />
      </section>
    </StorefrontShell>
  );
}
