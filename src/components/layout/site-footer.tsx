import Link from "next/link";
import {
  ChevronRight,
  Globe,
  Mail,
  MapPin,
  Phone,
  Printer,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { getUiText } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { ArticleCategory } from "@/features/articles/schema";
import type { Category } from "@/features/categories/schema";
import type { SiteSettings } from "@/features/settings/schema";

interface SiteFooterProps {
  locale: Locale;
  settings: SiteSettings;
  introLinks: Array<{ category: ArticleCategory; href: string }>;
  rootCategories: Category[];
}

function toTelHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "";
}

export function SiteFooter({
  locale,
  settings,
  introLinks,
  rootCategories,
}: SiteFooterProps) {
  const t = getUiText(locale);
  const homeHref = locale === "en" ? "/en" : "/";
  const productsBase = locale === "en" ? "/en/products" : "/san-pham";
  const hn = settings.hnOffice;
  const hcm = settings.hcmOffice;
  const hnHotline = hn.hotline || siteConfig.contact.hotline;
  const hnEmail = hn.email || siteConfig.contact.email;
  const hnTelHref = toTelHref(hn.telephone);
  const hnHotlineHref = toTelHref(hnHotline) || siteConfig.contact.hotlineHref;
  const hcmTelHref = toTelHref(hcm.telephone);
  const websiteLinks = (
    <span className="inline-flex flex-wrap items-center gap-x-1.5">
      <a
        href={siteConfig.social.parentSite}
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors hover:text-brand-primary-border hover:underline"
      >
        www.cic.com.vn
      </a>
      <span aria-hidden="true" className="text-white/40">
        |
      </span>
      <Link
        href={homeHref}
        className="transition-colors hover:text-brand-primary-border hover:underline"
      >
        www.consoft.vn
      </Link>
    </span>
  );

  return (
    <footer className="border-t-[3px] border-brand-primary bg-brand-navy text-white/90">
      <div className="wrap py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[230px_150px_1fr_1fr]">
          <div>
            <h3 className="mb-4 text-[20px] font-normal text-white">
              {t.introduction}
            </h3>
            <ul className="space-y-2 text-[14px]">
              {introLinks.map(({ category, href }) => {
                const localizedHref =
                  locale === "en"
                    ? href.replace(/^\/gioi-thieu/, "/en/about")
                    : href;
                return (
                  <li key={category.id}>
                    <Link
                      href={localizedHref}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-brand-primary-border"
                    >
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-brand-primary-border" />
                      <span>
                        {locale === "en" && category.enData.name
                          ? category.enData.name
                          : category.name}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[20px] font-normal text-white">
              {t.categories}
            </h3>
            <ul className="space-y-2 text-[14px]">
              {rootCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`${productsBase}/${cat.slug}`}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-brand-primary-border"
                  >
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-brand-primary-border" />
                    <span>
                      {locale === "en" && cat.enData.name
                        ? cat.enData.name
                        : cat.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[20px] font-normal text-white">
              {t.contact}
            </h3>
            <div className="space-y-2 text-[14px] leading-relaxed">
              <p className="font-bold text-white">
                {locale === "en" && hn.titleEn ? hn.titleEn : hn.title}
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-primary-border" />
                <span>
                  {locale === "en" && hn.addressEn ? hn.addressEn : hn.address}
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Phone className="mt-1 h-4 w-4 shrink-0 text-brand-primary-border" />
                <span>
                  {hnTelHref ? (
                    <a
                      href={hnTelHref}
                      className="transition-colors hover:text-brand-primary-border hover:underline"
                    >
                      {hn.telephone}
                    </a>
                  ) : (
                    hn.telephone
                  )}{" "}
                  - Hotline:{" "}
                  <a
                    href={hnHotlineHref}
                    className="font-bold text-brand-primary-border transition-colors hover:text-white hover:underline"
                  >
                    {hnHotline}
                  </a>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-brand-primary-border" />
                <a
                  href={`mailto:${hnEmail}`}
                  className="transition-colors hover:text-brand-primary-border hover:underline"
                >
                  {hnEmail}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Globe className="h-4 w-4 shrink-0 text-brand-primary-border" />
                {websiteLinks}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-[20px] font-normal text-white">
              {locale === "en" ? hcm.titleEn : hcm.title}
            </h3>
            <div className="space-y-2 text-[14px] leading-relaxed">
              <p className="flex items-start gap-2">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-primary-border" />
                <span>
                  {locale === "en" && hcm.addressEn ? hcm.addressEn : hcm.address}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-brand-primary-border" />
                {hcmTelHref ? (
                  <a
                    href={hcmTelHref}
                    className="transition-colors hover:text-brand-primary-border hover:underline"
                  >
                    {hcm.telephone}
                  </a>
                ) : (
                  <span>{hcm.telephone}</span>
                )}
              </p>
              <p className="flex items-center gap-2">
                <Printer className="h-4 w-4 shrink-0 text-brand-primary-border" />
                <span>Fax: {hcm.fax}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-brand-primary-border" />
                <a
                  href={`mailto:${hcm.email}`}
                  className="transition-colors hover:text-brand-primary-border hover:underline"
                >
                  {hcm.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Globe className="h-4 w-4 shrink-0 text-brand-primary-border" />
                {websiteLinks}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 bg-brand-footer py-4 text-center text-[13px] text-white/70">
        © {new Date().getFullYear()} {siteConfig.companyName} ·{" "}
        <Link href={homeHref} className="transition-colors hover:text-white hover:underline">
          {siteConfig.shortName}
        </Link>
      </div>
    </footer>
  );
}
