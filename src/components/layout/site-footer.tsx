import Link from "next/link";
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

export function SiteFooter({
  locale,
  settings,
  introLinks,
  rootCategories,
}: SiteFooterProps) {
  const t = getUiText(locale);
  const productsBase = locale === "en" ? "/en/products" : "/san-pham";
  const hn = settings.hnOffice;
  const hcm = settings.hcmOffice;

  return (
    <footer className="border-t border-white/10 bg-brand-footer text-white/85">
      <div className="wrap py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-2">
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
                      className="transition-colors hover:text-brand-primary-border"
                    >
                      {locale === "en" && category.enData.name
                        ? category.enData.name
                        : category.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="mb-4 text-[20px] font-normal text-white">
              {t.categories}
            </h3>
            <ul className="space-y-2 text-[14px]">
              {rootCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`${productsBase}/${cat.slug}`}
                    className="transition-colors hover:text-brand-primary-border"
                  >
                    {locale === "en" && cat.enData.name
                      ? cat.enData.name
                      : cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="mb-4 text-[20px] font-normal text-white">
              {t.contact}
            </h3>
            <div className="space-y-1.5 text-[14px] leading-relaxed">
              <p className="font-bold text-white">
                {locale === "en" && hn.titleEn ? hn.titleEn : hn.title}
              </p>
              <p>
                {locale === "en" ? "Add" : "Địa chỉ"}:{" "}
                {locale === "en" && hn.addressEn ? hn.addressEn : hn.address}
              </p>
              <p>
                {locale === "en" ? "Tel" : "Điện thoại"}: {hn.telephone} - Hotline:{" "}
                <a
                  href={siteConfig.contact.hotlineHref}
                  className="font-bold text-brand-primary-border hover:text-white"
                >
                  {hn.hotline || siteConfig.contact.hotline}
                </a>
              </p>
              <p>
                Email:{" "}
                <a
                  href={`mailto:${hn.email || siteConfig.contact.email}`}
                  className="hover:text-brand-primary-border"
                >
                  {hn.email || siteConfig.contact.email}
                </a>
              </p>
              <p>Website: www.cic.com.vn | www.consoft.vn</p>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h3 className="mb-4 text-[20px] font-normal text-white">
              {locale === "en" ? hcm.titleEn : hcm.title}
            </h3>
            <div className="space-y-1.5 text-[14px] leading-relaxed">
              <p>{locale === "en" && hcm.addressEn ? hcm.addressEn : hcm.address}</p>
              <p>
                {locale === "en" ? "Tel" : "Điện thoại"}: {hcm.telephone}
              </p>
              <p>Fax: {hcm.fax}</p>
              <p>
                Email:{" "}
                <a
                  href={`mailto:${hcm.email}`}
                  className="hover:text-brand-primary-border"
                >
                  {hcm.email}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-[13px] text-white/60">
        © {new Date().getFullYear()} {siteConfig.companyName} · {siteConfig.shortName}
      </div>
    </footer>
  );
}
