import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/types";
import { getMenuTree, getRootCategories } from "@/features/categories/service";
import { getFooterIntroLinks } from "@/features/articles/service";
import { listActivePartners } from "@/features/partners/service";
import { getSupportsByRegion } from "@/features/supports/service";
import { getSiteSettings } from "@/features/settings/service";
import { SiteTopBar } from "./site-top-bar";
import { SiteNavBar } from "./site-nav-bar";
import { PartnerMarquee } from "./partner-marquee";
import { SiteFooter } from "./site-footer";
import { HotlineDrawer } from "./hotline-drawer";
import { OnlineSupportWidget } from "./online-support-widget";

interface StorefrontShellProps {
  locale: Locale;
  children: ReactNode;
}

export async function StorefrontShell({ locale, children }: StorefrontShellProps) {
  const [menuTree, rootCategories, introLinks, partners, supports, settings] =
    await Promise.all([
      getMenuTree(),
      getRootCategories(),
      getFooterIntroLinks(),
      listActivePartners(),
      getSupportsByRegion(),
      getSiteSettings(),
    ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header>
        <SiteTopBar locale={locale} settings={settings} />
      </header>
      <SiteNavBar locale={locale} menuTree={menuTree} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <PartnerMarquee locale={locale} partners={partners} />
      <SiteFooter
        locale={locale}
        settings={settings}
        introLinks={introLinks}
        rootCategories={rootCategories}
      />
      <HotlineDrawer
        locale={locale}
        north={supports.north}
        south={supports.south}
      />
      <OnlineSupportWidget
        locale={locale}
        hotline={settings.hotline || siteConfig.contact.hotline}
        hotlineHref={siteConfig.contact.hotlineHref}
        email={settings.email || siteConfig.contact.email}
        zaloUrl={settings.zaloUrl || siteConfig.social.zalo}
      />
    </div>
  );
}
