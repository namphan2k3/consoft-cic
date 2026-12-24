import type { Locale } from "@/lib/types";
import type { StaticPage } from "@/features/pages/schema";
import { getInnerBanner } from "@/features/banners/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { PageBanner } from "@/components/ui/page-banner";
import { SafeHtml } from "@/components/ui/safe-html";

export async function StaticPageView({
  locale,
  page,
}: {
  locale: Locale;
  page: StaticPage;
}) {
  const innerBanner = await getInnerBanner();
  const title =
    locale === "en" && page.enData.title ? page.enData.title : page.title;
  const contentHtml =
    locale === "en" && page.enData.contentHtml
      ? page.enData.contentHtml
      : page.contentHtml;

  return (
    <StorefrontShell locale={locale}>
      <PageBanner imageUrl={innerBanner?.imageUrl ?? ""} title={title} />
      <article className="wrap py-12">
        <div className="animate-page-enter mx-auto max-w-4xl border border-line bg-white p-6 sm:p-10">
          <h1 className="mb-6 border-l-4 border-brand-primary pl-3 text-[28px] font-bold text-brand-navy">
            {title}
          </h1>
          <SafeHtml html={contentHtml} />
        </div>
      </article>
    </StorefrontShell>
  );
}
