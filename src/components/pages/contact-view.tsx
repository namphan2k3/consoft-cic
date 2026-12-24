import type { Locale } from "@/lib/types";
import { getUiText } from "@/lib/i18n";
import { getInnerBanner } from "@/features/banners/service";
import { getStaticPageBySlug } from "@/features/pages/service";
import { getSiteSettings } from "@/features/settings/service";
import { StorefrontShell } from "@/components/layout/storefront-shell";
import { PageBanner } from "@/components/ui/page-banner";
import { SafeHtml } from "@/components/ui/safe-html";
import { LeadForm } from "@/components/ui/lead-form";
import { ContactOfficesSection } from "@/components/sections/contact-offices-section";

export async function ContactView({ locale }: { locale: Locale }) {
  const [innerBanner, settings, contactPage] = await Promise.all([
    getInnerBanner(),
    getSiteSettings(),
    getStaticPageBySlug("contact"),
  ]);
  const t = getUiText(locale);
  const introHtml =
    locale === "en" && contactPage?.enData.contentHtml
      ? contactPage.enData.contentHtml
      : contactPage?.contentHtml ?? "";

  return (
    <StorefrontShell locale={locale}>
      <PageBanner
        imageUrl={innerBanner?.imageUrl ?? ""}
        title={t.contact}
      />
      <section className="wrap py-12">
        <h2 className="mb-3 border-l-4 border-brand-primary pl-3 text-[28px] font-bold text-brand-navy">
          {t.contactPage.heading}
        </h2>
        {introHtml.trim() && (
          <div className="mx-auto mt-6 max-w-4xl">
            <SafeHtml html={introHtml} />
          </div>
        )}
        <div className="animate-page-enter mx-auto mt-8 max-w-4xl border border-t-[3px] border-line border-t-brand-primary bg-surface-soft p-6 sm:p-8">
          <div className="mb-6 text-center">
            <p className="text-[16px] font-bold uppercase text-brand-primary">
              {t.contactPage.sendMessage}
            </p>
            <p className="mt-1 text-[14px] text-ink-body">
              {t.contactPage.respondNote}
            </p>
          </div>
          <LeadForm
            locale={locale}
            leadType="contact"
            sourcePage={locale === "en" ? "/en/contact" : "/lien-he"}
          />
        </div>

        <ContactOfficesSection locale={locale} settings={settings} />
      </section>
    </StorefrontShell>
  );
}
