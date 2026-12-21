import Image from "next/image";
import Link from "next/link";
import { PhoneCall, Search } from "lucide-react";
import {
  FacebookIcon,
  YoutubeIcon,
  ZaloIcon,
} from "@/components/ui/brand-icons";
import { siteConfig } from "@/config/site";
import { getUiText, localePrefix } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { SiteSettings } from "@/features/settings/schema";

interface SiteTopBarProps {
  locale: Locale;
  settings: SiteSettings;
}

export function SiteTopBar({ locale, settings }: SiteTopBarProps) {
  const t = getUiText(locale);
  const prefix = localePrefix(locale);
  const searchAction = locale === "en" ? "/en/search" : "/tim-kiem";
  const companyName =
    locale === "en" && settings.siteNameEn
      ? settings.siteNameEn
      : settings.siteName || siteConfig.companyName;

  return (
    <div className="border-b border-line bg-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-3">
        <Link
          href={prefix || "/"}
          className="flex min-w-0 items-center gap-3 md:gap-4"
        >
          <Image
            src={siteConfig.logos.primary}
            alt={`${companyName} - Since 1990`}
            width={140}
            height={76}
            priority
            unoptimized
            className="h-11 w-auto shrink-0 md:h-12"
          />
          <span className="truncate text-[14px] font-bold uppercase tracking-[0.02em] text-brand-navy sm:text-[18px] lg:text-[22px]">
            {companyName}
          </span>
        </Link>

        <div className="hidden items-center gap-4 lg:flex">
          <div className="flex items-center gap-2.5 text-[13px] leading-tight">
            <PhoneCall
              className="animate-phone-ring h-6 w-6 shrink-0 text-brand-primary"
              strokeWidth={1.75}
            />
            <div className="flex flex-col font-bold text-brand-primary">
              <a
                href={siteConfig.contact.hotlineHref}
                className="hover:text-brand-primary-hover"
              >
                {settings.hotline || siteConfig.contact.hotline}
              </a>
              <a
                href={siteConfig.contact.hotlineSecondaryHref}
                className="hover:text-brand-primary-hover"
              >
                {settings.hotlineSecondary || siteConfig.contact.hotlineSecondary}
              </a>
            </div>
            <a
              href={settings.zaloUrl || siteConfig.social.zalo}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex shrink-0 items-center transition-transform hover:scale-105"
              aria-label="Chat Zalo CIC"
              title="Chat Zalo CIC"
            >
              <ZaloIcon className="h-9 w-9" />
            </a>
          </div>

          <form
            method="get"
            action={searchAction}
            className="flex h-9 items-center border border-line-input bg-white focus-within:border-brand-primary"
          >
            <input
              type="search"
              name="q"
              placeholder={locale === "en" ? "Search..." : "Tìm kiếm..."}
              aria-label={t.search}
              className="h-full w-48 bg-transparent px-3 text-[13px] text-ink-primary placeholder:text-ink-subtle focus:outline-none xl:w-52"
            />
            <button
              type="submit"
              aria-label={t.search}
              className="flex h-full w-9 items-center justify-center bg-surface-soft text-brand-navy transition-colors hover:bg-brand-primary hover:text-white"
            >
              <Search className="h-4 w-4" strokeWidth={2} />
            </button>
          </form>

          <div className="flex items-center gap-1.5">
            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook CIC"
                title="Facebook CIC"
                className="flex h-8 w-8 items-center justify-center bg-brand-navy text-white transition-colors hover:bg-brand-primary"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
            )}
            {settings.youtubeUrl && (
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube CIC"
                title="YouTube CIC"
                className="flex h-8 w-8 items-center justify-center bg-brand-primary text-white transition-colors hover:bg-brand-primary-hover"
              >
                <YoutubeIcon className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
