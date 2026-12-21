import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import type { Locale } from "@/lib/types";
import { getUiText } from "@/lib/i18n";
import { searchProducts } from "@/features/products/service";
import { searchArticles } from "@/features/articles/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";

export async function SearchView({
  locale,
  query,
}: {
  locale: Locale;
  query: string;
}) {
  const t = getUiText(locale);
  const q = query.trim();
  const [products, articles] = q
    ? await Promise.all([searchProducts(q, locale), searchArticles(q, locale)])
    : [[], []];
  const productsBase = locale === "en" ? "/en/products" : "/san-pham";
  const newsBase = locale === "en" ? "/en/news" : "/tin-tuc";
  const searchAction = locale === "en" ? "/en/search" : "/tim-kiem";

  return (
    <StorefrontShell locale={locale}>
      <section className="wrap py-12">
        <h1 className="mb-6 border-l-4 border-brand-primary pl-3 text-[28px] font-bold text-brand-navy">
          {t.search}
        </h1>
        <form
          method="get"
          action={searchAction}
          className="mb-10 flex max-w-xl border border-line-input bg-white focus-within:border-brand-primary"
        >
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t.searchPlaceholder}
            className="h-12 flex-1 px-4 text-[14px] text-ink-primary focus:outline-none"
          />
          <button
            type="submit"
            className="flex h-12 items-center gap-2 bg-brand-primary px-6 text-[14px] font-bold text-white hover:bg-brand-primary-hover"
          >
            <Search className="h-4 w-4" />
            {t.search}
          </button>
        </form>

        {q && products.length === 0 && articles.length === 0 && (
          <div className="border border-line bg-surface-soft p-10 text-center text-ink-body">
            {t.noResults}
          </div>
        )}

        {products.length > 0 && (
          <div className="mb-12">
            <h2 className="mb-6 text-[22px] font-bold text-brand-navy">
              {t.products} ({products.length})
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => {
                const name =
                  locale === "en" && p.enData.name ? p.enData.name : p.name;
                return (
                  <Link
                    key={p.id}
                    href={`${productsBase}/${p.categorySlug}/${p.slug}`}
                    className="group border border-t-[3px] border-line border-t-transparent bg-white p-4 transition-all duration-200 hover:-translate-y-1 hover:border-t-brand-primary hover:shadow-card"
                  >
                    <div className="relative h-[160px] bg-white">
                      {p.imageUrl && (
                        <Image
                          src={p.imageUrl}
                          alt={name}
                          fill
                          unoptimized
                          className="object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      )}
                    </div>
                    <p className="mt-3 text-center text-[15px] font-bold text-brand-navy group-hover:text-brand-primary">
                      {name}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {articles.length > 0 && (
          <div>
            <h2 className="mb-6 text-[22px] font-bold text-brand-navy">
              {t.news} ({articles.length})
            </h2>
            <ul className="divide-y divide-line border border-line bg-white">
              {articles.map((a) => {
                const title =
                  locale === "en" && a.enData.title ? a.enData.title : a.title;
                return (
                  <li key={a.id} className="p-4 hover:bg-surface-soft">
                    <Link
                      href={`${newsBase}/${a.slug}`}
                      className="text-[16px] font-bold text-brand-navy hover:text-brand-primary"
                    >
                      {title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </StorefrontShell>
  );
}
