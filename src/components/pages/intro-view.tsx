import { notFound } from "next/navigation";
import type { Locale } from "@/lib/types";
import { getIntroArticleBySlug } from "@/features/articles/service";
import { getInnerBanner } from "@/features/banners/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { PageBanner } from "@/components/ui/page-banner";
import { SafeHtml } from "@/components/ui/safe-html";

export async function IntroView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const [article, innerBanner] = await Promise.all([
    getIntroArticleBySlug(slug),
    getInnerBanner(),
  ]);
  if (!article) notFound();

  const title =
    locale === "en" && article.enData.title ? article.enData.title : article.title;
  const contentHtml =
    locale === "en" && article.enData.contentHtml
      ? article.enData.contentHtml
      : article.contentHtml;

  return (
    <StorefrontShell locale={locale}>
      <PageBanner imageUrl={innerBanner?.imageUrl ?? ""} title={title} />
      <article className="wrap py-12">
        <div className="animate-page-enter mx-auto max-w-[820px]">
          <h1 className="mb-6 border-l-4 border-brand-primary pl-3 text-[28px] font-bold text-brand-navy">
            {title}
          </h1>
          <SafeHtml html={contentHtml} />
        </div>
      </article>
    </StorefrontShell>
  );
}
