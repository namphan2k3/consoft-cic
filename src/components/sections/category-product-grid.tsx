"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { getUiText } from "@/lib/i18n";
import { computeStaggerDelay } from "@/lib/motion";
import { normalizeVietnameseSearch, type Locale } from "@/lib/types";
import type { Product } from "@/features/products/schema";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface CategoryProductGridProps {
  locale: Locale;
  products: Product[];
}

export function CategoryProductGrid({
  locale,
  products,
}: CategoryProductGridProps) {
  const t = getUiText(locale);
  const productsBase = locale === "en" ? "/en/products" : "/san-pham";
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = normalizeVietnameseSearch(query);
    if (!needle) return products;
    return products.filter((p) => {
      const name = locale === "en" && p.enData.name ? p.enData.name : p.name;
      const desc =
        locale === "en" && p.enData.shortFeature
          ? p.enData.shortFeature
          : p.shortFeature;
      return normalizeVietnameseSearch(`${name} ${p.name} ${desc}`).includes(needle);
    });
  }, [locale, products, query]);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[14px] text-ink-muted">
          {filtered.length} {locale === "en" ? "products" : "sản phẩm"}
        </p>
        <div className="flex h-10 w-full items-center border border-line-input bg-white focus-within:border-brand-primary sm:w-72">
          <Search className="ml-3 h-4 w-4 text-ink-subtle" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.search}
            className="h-full w-full bg-transparent px-3 text-[13px] text-ink-primary focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-line bg-surface-soft p-10 text-center text-ink-body">
          {t.noResults}
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, idx) => {
            const name = locale === "en" && p.enData.name ? p.enData.name : p.name;
            const shortDesc =
              locale === "en" && p.enData.shortFeature
                ? p.enData.shortFeature
                : p.shortFeature;
            const href = `${productsBase}/${p.categorySlug}/${p.slug}`;
            return (
              <ScrollReveal
                key={p.id}
                delayMs={computeStaggerDelay(idx, 3, 45)}
                disabled={Boolean(query.trim())}
                className="h-full"
              >
                <article
                  className="group flex h-full flex-col border border-t-[3px] border-line border-t-transparent bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-t-brand-primary hover:shadow-card"
                >
                <Link
                  href={href}
                  className="relative flex h-[175px] w-full items-center justify-center overflow-hidden bg-white"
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
                <h3 className="mt-4 text-center text-[15px] leading-relaxed">
                  <Link
                    href={href}
                    className="font-bold text-brand-navy hover:text-brand-primary"
                  >
                    {name}
                  </Link>
                  {shortDesc && (
                    <span className="text-ink-body">
                      {" "}
                      - {shortDesc.length > 120 ? `${shortDesc.slice(0, 120)}…` : shortDesc}
                    </span>
                  )}
                </h3>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
