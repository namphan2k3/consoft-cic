import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/lib/types";
import { getUiText } from "@/lib/i18n";
import { listNews } from "@/features/articles/service";
import { getInnerBanner } from "@/features/banners/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { PageBanner } from "@/components/ui/page-banner";

export async function NewsListView({
  locale,
  page = 1,
}: {
  locale: Locale;
  page?: number;
}) {
  const [news, innerBanner] = await Promise.all([
    listNews(page, 12),
    getInnerBanner(),
  ]);
  const t = getUiText(locale);
  const newsBase = locale === "en" ? "/en/news" : "/tin-tuc";

  return (
    <StorefrontShell locale={locale}>
      <PageBanner imageUrl={innerBanner?.imageUrl ?? ""} title={t.news} />
      <section className="wrap py-12">
        <div className="mb-8 flex items-baseline justify-between">
          <h2 className="border-l-4 border-brand-primary pl-3 text-[28px] font-bold text-brand-navy">
            {t.news}
          </h2>
          <span className="text-[13px] text-ink-muted">
            {news.total} {locale === "en" ? "articles" : "bài viết"}
          </span>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {news.items.map((item) => {
            const title =
              locale === "en" && item.enData.title ? item.enData.title : item.title;
            const sapo =
              locale === "en" && item.enData.sapo ? item.enData.sapo : item.sapo;
            const href = `${newsBase}/${item.slug}`;
            return (
              <article
                key={item.id}
                className="group flex flex-col border border-t-[3px] border-line border-t-transparent bg-white transition-all duration-200 hover:-translate-y-1 hover:border-t-brand-primary hover:shadow-card"
              >
                <Link
                  href={href}
                  className="relative block h-[200px] w-full overflow-hidden bg-surface-soft"
                >
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={title}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-[16px] font-bold leading-snug text-brand-navy">
                    <Link href={href} className="hover:text-brand-primary">
                      {title}
                    </Link>
                  </h3>
                  {sapo && (
                    <p className="mt-2.5 line-clamp-3 text-[14px] leading-relaxed text-ink-body">
                      {sapo.slice(0, 200)}
                    </p>
                  )}
                  <Link href={href} className="mt-auto inline-flex items-center gap-1.5 pt-4 text-link-cic">
                    <span>{t.readMore}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {news.totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-12 flex flex-wrap items-center justify-center gap-2"
          >
            {news.page > 1 && (
              <Link
                href={`${newsBase}?page=${news.page - 1}`}
                className="inline-flex items-center gap-1 border border-line-input px-3 py-1.5 text-[13px] font-bold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{t.prev}</span>
              </Link>
            )}
            <span className="border border-brand-primary bg-brand-primary px-3.5 py-1.5 text-[13px] font-bold text-white">
              {news.page} / {news.totalPages}
            </span>
            {news.page < news.totalPages && (
              <Link
                href={`${newsBase}?page=${news.page + 1}`}
                className="inline-flex items-center gap-1 border border-line-input px-3 py-1.5 text-[13px] font-bold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
              >
                <span>{t.next}</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </nav>
        )}
      </section>
    </StorefrontShell>
  );
}
