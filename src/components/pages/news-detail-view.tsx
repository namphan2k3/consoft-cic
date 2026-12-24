import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar } from "lucide-react";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
} from "@/lib/seo-metadata";
import { computeStaggerDelay } from "@/lib/motion";
import type { Locale } from "@/lib/types";
import { getUiText } from "@/lib/i18n";
import { getArticleBySlug, getRelatedNews } from "@/features/articles/service";
import { getInnerBanner } from "@/features/banners/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { PageBanner } from "@/components/ui/page-banner";
import { SafeHtml } from "@/components/ui/safe-html";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export async function NewsDetailView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const [article, innerBanner] = await Promise.all([
    getArticleBySlug(slug),
    getInnerBanner(),
  ]);
  if (!article) notFound();

  const related = await getRelatedNews(article.id, 3);
  const t = getUiText(locale);
  const newsBase = locale === "en" ? "/en/news" : "/tin-tuc";
  const articlePath = `${newsBase}/${article.slug}`;
  const title =
    locale === "en" && article.enData.title ? article.enData.title : article.title;
  const sapo =
    locale === "en" && article.enData.sapo ? article.enData.sapo : article.sapo;
  const contentHtml =
    locale === "en" && article.enData.contentHtml
      ? article.enData.contentHtml
      : article.contentHtml;
  const jsonLd = [
    buildArticleJsonLd({
      title,
      description:
        locale === "en"
          ? article.enData.seo.description || sapo
          : article.seo.description || sapo,
      imageUrl: article.imageUrl,
      path: articlePath,
      publishedAt: article.publishedAt,
    }),
    buildBreadcrumbJsonLd([
      { name: locale === "en" ? "Home" : "Trang chủ", path: locale === "en" ? "/en" : "/" },
      { name: t.news, path: newsBase },
      { name: title, path: articlePath },
    ]),
  ];

  return (
    <StorefrontShell locale={locale}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBanner imageUrl={innerBanner?.imageUrl ?? ""} title={t.news} />
      <article className="wrap py-12">
        <div className="animate-page-enter mx-auto max-w-[780px]">
          <Link href={newsBase} className="text-link-cic group inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-1" />
            <span>{t.news}</span>
          </Link>
          <h1 className="mt-4 text-[26px] font-bold leading-snug text-brand-navy sm:text-[34px]">
            {title}
          </h1>
          {article.publishedAt && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-ink-muted">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>{article.publishedAt}</span>
            </p>
          )}
          {sapo && (
            <p className="mt-5 border-l-4 border-brand-primary bg-surface-soft p-4 text-[16px] font-medium leading-relaxed text-brand-navy">
              {sapo}
            </p>
          )}
          <div className="mt-8">
            <SafeHtml html={contentHtml} />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-line bg-surface-soft py-12">
          <div className="wrap">
            <h2 className="mb-6 border-l-4 border-brand-primary pl-3 text-[22px] font-bold text-brand-navy">
              {locale === "en" ? "Related Articles" : "Bài viết liên quan"}
            </h2>
            <div className="grid gap-6 sm:grid-cols-3">
              {related.map((item, idx) => {
                const rTitle =
                  locale === "en" && item.enData.title ? item.enData.title : item.title;
                return (
                  <ScrollReveal
                    key={item.id}
                    delayMs={computeStaggerDelay(idx, 3, 55)}
                    className="h-full"
                  >
                    <Link
                      href={`${newsBase}/${item.slug}`}
                      className="group flex h-full flex-col border border-t-[3px] border-line border-t-transparent bg-white transition-all duration-200 hover:-translate-y-1 hover:border-t-brand-primary hover:shadow-card"
                    >
                      <div className="relative h-[160px] bg-surface-soft">
                        {item.imageUrl && (
                          <Image
                            src={item.imageUrl}
                            alt={rTitle}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        )}
                      </div>
                      <p className="p-4 text-[14px] font-bold text-brand-navy">
                        {rTitle}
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
