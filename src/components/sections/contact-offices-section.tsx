import { siteConfig } from "@/config/site";
import { getUiText } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { SiteSettings } from "@/features/settings/schema";

interface ContactOfficesSectionProps {
  locale: Locale;
  settings: SiteSettings;
}

export function ContactOfficesSection({
  locale,
  settings,
}: ContactOfficesSectionProps) {
  const t = getUiText(locale);
  const hn = settings.hnOffice;
  const hcm = settings.hcmOffice;

  return (
    <section className="mt-14 border-t border-line pt-12">
      <h2 className="mb-8 text-[26px] font-normal text-brand-navy">
        {t.contactPage.offices}
      </h2>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="flex flex-col border border-t-[3px] border-line border-t-brand-primary bg-surface-soft p-6">
          <h3 className="text-[18px] font-bold text-brand-navy">
            {t.contactPage.hnOffice}
          </h3>
          <p className="mt-2 text-[14px] font-bold text-brand-navy">
            {locale === "en" && hn.titleEn ? hn.titleEn : hn.title}
          </p>
          <p className="mt-1 text-[14px] text-ink-body">
            {locale === "en" && hn.addressEn ? hn.addressEn : hn.address}
          </p>
          <p className="mt-1 text-[14px] text-ink-body">
            {locale === "en" ? "Tel" : "Điện thoại"}: {hn.telephone} · Hotline:{" "}
            <a href={siteConfig.contact.hotlineHref} className="font-bold text-brand-primary">
              {hn.hotline || siteConfig.contact.hotline}
            </a>
          </p>
          <p className="mt-1 text-[14px] text-ink-body">
            Email: {hn.email || siteConfig.contact.email}
          </p>
          <div className="mt-4 h-[320px] w-full overflow-hidden border border-line bg-white">
            <iframe
              src={siteConfig.contact.mapEmbedUrl}
              title={t.contactPage.hnOffice}
              loading="lazy"
              className="h-full w-full border-0"
            />
          </div>
        </div>

        <div className="flex flex-col border border-t-[3px] border-line border-t-brand-navy bg-surface-soft p-6">
          <h3 className="text-[18px] font-bold text-brand-navy">
            {t.contactPage.hcmOffice}
          </h3>
          <p className="mt-2 text-[14px] font-bold text-brand-navy">
            {locale === "en" ? hcm.titleEn : hcm.title}
          </p>
          <p className="mt-1 text-[14px] text-ink-body">
            {locale === "en" && hcm.addressEn ? hcm.addressEn : hcm.address}
          </p>
          <p className="mt-1 text-[14px] text-ink-body">
            {locale === "en" ? "Tel" : "Điện thoại"}: {hcm.telephone} · Fax: {hcm.fax}
          </p>
          <p className="mt-1 text-[14px] text-ink-body">Email: {hcm.email}</p>
          <div className="mt-4 h-[320px] w-full overflow-hidden border border-line bg-white">
            <iframe
              src={siteConfig.contact.hcmBranch.mapEmbedUrl}
              title={t.contactPage.hcmOffice}
              loading="lazy"
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
