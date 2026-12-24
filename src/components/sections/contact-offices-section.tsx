import { Building2, Mail, MapPin, Phone, Printer } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getUiText } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { SiteSettings } from "@/features/settings/schema";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface ContactOfficesSectionProps {
  locale: Locale;
  settings: SiteSettings;
}

function toTelHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "";
}

export function ContactOfficesSection({
  locale,
  settings,
}: ContactOfficesSectionProps) {
  const t = getUiText(locale);
  const hn = settings.hnOffice;
  const hcm = settings.hcmOffice;
  const hnHotline = hn.hotline || siteConfig.contact.hotline;
  const hnTelHref = toTelHref(hn.telephone);
  const hnHotlineHref = toTelHref(hnHotline) || siteConfig.contact.hotlineHref;
  const hcmTelHref = toTelHref(hcm.telephone);

  return (
    <section className="mt-14 border-t border-line pt-12">
      <h2 className="mb-8 text-[26px] font-normal text-brand-navy">
        {t.contactPage.offices}
      </h2>
      <div className="grid gap-8 lg:grid-cols-2">
        <ScrollReveal delayMs={0} className="h-full">
          <div className="flex h-full flex-col border border-t-[3px] border-line border-t-brand-primary bg-surface-soft p-6">
          <h3 className="flex items-center gap-2 text-[18px] font-bold text-brand-navy">
            <Building2 className="h-5 w-5 shrink-0 text-brand-primary" />
            <span>{t.contactPage.hnOffice}</span>
          </h3>
          <p className="mt-2 text-[14px] font-bold text-brand-navy">
            {locale === "en" && hn.titleEn ? hn.titleEn : hn.title}
          </p>
          <p className="mt-1.5 flex items-start gap-2 text-[14px] text-ink-body">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
            <span>{locale === "en" && hn.addressEn ? hn.addressEn : hn.address}</span>
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-[14px] text-ink-body">
            <Phone className="h-4 w-4 shrink-0 text-brand-primary" />
            <span>
              {hnTelHref ? (
                <a href={hnTelHref} className="hover:text-brand-primary hover:underline">
                  {hn.telephone}
                </a>
              ) : (
                hn.telephone
              )}{" "}
              · Hotline:{" "}
              <a href={hnHotlineHref} className="font-bold text-brand-primary hover:underline">
                {hnHotline}
              </a>
            </span>
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-[14px] text-ink-body">
            <Mail className="h-4 w-4 shrink-0 text-brand-primary" />
            <a
              href={`mailto:${hn.email || siteConfig.contact.email}`}
              className="hover:text-brand-primary hover:underline"
            >
              {hn.email || siteConfig.contact.email}
            </a>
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
        </ScrollReveal>

        <ScrollReveal delayMs={70} className="h-full">
          <div className="flex h-full flex-col border border-t-[3px] border-line border-t-brand-navy bg-surface-soft p-6">
          <h3 className="flex items-center gap-2 text-[18px] font-bold text-brand-navy">
            <Building2 className="h-5 w-5 shrink-0 text-brand-navy" />
            <span>{t.contactPage.hcmOffice}</span>
          </h3>
          <p className="mt-2 text-[14px] font-bold text-brand-navy">
            {locale === "en" ? hcm.titleEn : hcm.title}
          </p>
          <p className="mt-1.5 flex items-start gap-2 text-[14px] text-ink-body">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy" />
            <span>{locale === "en" && hcm.addressEn ? hcm.addressEn : hcm.address}</span>
          </p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-ink-body">
            <span className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-brand-navy" />
              {hcmTelHref ? (
                <a href={hcmTelHref} className="hover:text-brand-primary hover:underline">
                  {hcm.telephone}
                </a>
              ) : (
                <span>{hcm.telephone}</span>
              )}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Printer className="h-4 w-4 shrink-0 text-brand-navy" />
              <span>Fax: {hcm.fax}</span>
            </span>
          </p>
          <p className="mt-1.5 flex items-center gap-2 text-[14px] text-ink-body">
            <Mail className="h-4 w-4 shrink-0 text-brand-navy" />
            <a
              href={`mailto:${hcm.email}`}
              className="hover:text-brand-primary hover:underline"
            >
              {hcm.email}
            </a>
          </p>
          <div className="mt-4 h-[320px] w-full overflow-hidden border border-line bg-white">
            <iframe
              src={siteConfig.contact.hcmBranch.mapEmbedUrl}
              title={t.contactPage.hcmOffice}
              loading="lazy"
              className="h-full w-full border-0"
            />
          </div>
        </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
