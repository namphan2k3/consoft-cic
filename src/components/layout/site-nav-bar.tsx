"use client";

import { useEffect, useState, type SyntheticEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Home,
  Menu,
  Newspaper,
  PhoneCall,
  Search,
  X,
} from "lucide-react";
import { UkFlagIcon, VietnamFlagIcon } from "@/components/ui/brand-icons";
import { getUiText, localePrefix } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { MenuCategoryNode } from "@/features/categories/schema";
import { computeFlyoutPlacement, shouldAlignDropdownRight } from "./nav-flyout-position";

interface SiteNavBarProps {
  locale: Locale;
  menuTree: MenuCategoryNode[];
}

function buildSwitchLocaleHref(pathname: string, target: Locale): string {
  const clean = pathname || "/";
  if (target === "en") {
    if (clean === "/") return "/en";
    if (clean.startsWith("/en")) return clean;
    if (clean.startsWith("/san-pham")) return clean.replace(/^\/san-pham/, "/en/products");
    if (clean.startsWith("/tin-tuc")) return clean.replace(/^\/tin-tuc/, "/en/news");
    if (clean.startsWith("/gioi-thieu")) return clean.replace(/^\/gioi-thieu/, "/en/about");
    if (clean.startsWith("/lien-he")) return "/en/contact";
    if (clean.startsWith("/tim-kiem")) return "/en/search";
    return "/en";
  }
  if (clean === "/en" || clean === "/en/") return "/";
  if (clean.startsWith("/en/products")) return clean.replace(/^\/en\/products/, "/san-pham");
  if (clean.startsWith("/en/news")) return clean.replace(/^\/en\/news/, "/tin-tuc");
  if (clean.startsWith("/en/about")) return clean.replace(/^\/en\/about/, "/gioi-thieu");
  if (clean.startsWith("/en/contact")) return "/lien-he";
  if (clean.startsWith("/en/search")) return "/tim-kiem";
  return "/";
}

export function SiteNavBar({ locale, menuTree }: SiteNavBarProps) {
  const t = getUiText(locale);
  const prefix = localePrefix(locale);
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedCatId, setExpandedCatId] = useState<string | null>(null);

  const productsBase = locale === "en" ? "/en/products" : "/san-pham";
  const newsHref = locale === "en" ? "/en/news" : "/tin-tuc";
  const contactHref = locale === "en" ? "/en/contact" : "/lien-he";
  const searchAction = locale === "en" ? "/en/search" : "/tim-kiem";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isHome = pathname === "/" || pathname === "/en";

  const alignLevel2Dropdown = (e: SyntheticEvent<HTMLLIElement>) => {
    const dropdown = e.currentTarget.querySelector<HTMLElement>('[data-dropdown="l2"]');
    if (!dropdown) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const panelWidth = Math.max(dropdown.offsetWidth, 250);
    const alignRight = shouldAlignDropdownRight({
      anchorLeft: rect.left,
      panelWidth,
      viewportWidth: window.innerWidth,
    });
    dropdown.style.left = alignRight ? "auto" : "0px";
    dropdown.style.right = alignRight ? "0px" : "auto";
  };

  const positionLevel3Flyout = (e: SyntheticEvent<HTMLLIElement>) => {
    const flyout = e.currentTarget.querySelector<HTMLElement>('[data-flyout="l3"]');
    if (!flyout) return;
    const anchor = e.currentTarget.getBoundingClientRect();
    const panelHeight = flyout.scrollHeight || flyout.offsetHeight;
    const panelWidth = Math.max(flyout.offsetWidth, 230);
    const placement = computeFlyoutPlacement({
      anchorTop: anchor.top,
      anchorLeft: anchor.left,
      anchorRight: anchor.right,
      panelHeight,
      panelWidth,
      viewportHeight: window.innerHeight,
      viewportWidth: window.innerWidth,
      minTop: 60,
      margin: 12,
    });
    flyout.style.top = `${placement.topOffset}px`;
    flyout.style.maxHeight = `${placement.maxHeight}px`;
    flyout.dataset.flipX = placement.flipLeft ? "true" : "false";
  };

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky top-0 z-40 border-b-2 border-brand-primary bg-white text-brand-navy shadow-sm"
    >
      <div className="wrap flex h-[52px] items-center justify-between gap-2">
        <div className="flex h-full items-center">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="mr-2 flex h-10 w-10 items-center justify-center text-brand-navy hover:bg-surface-soft lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <ul className="hidden h-full items-center lg:flex">
            <li className="h-full">
              <Link
                href={prefix || "/"}
                aria-label="Home"
                className={`flex h-full items-center px-3.5 transition-colors ${
                  isHome
                    ? "bg-brand-primary text-white"
                    : "text-brand-navy hover:bg-brand-primary-light hover:text-brand-primary"
                }`}
              >
                <Home className="h-4 w-4" strokeWidth={2} />
              </Link>
            </li>
            <li className="h-full">
              <Link
                href={newsHref}
                className={`flex h-full items-center whitespace-nowrap px-3.5 text-[13px] font-bold uppercase tracking-[0.03em] transition-colors ${
                  pathname.startsWith(newsHref)
                    ? "bg-brand-primary text-white"
                    : "text-brand-navy hover:bg-brand-primary-light hover:text-brand-primary"
                }`}
              >
                {t.news}
              </Link>
            </li>

            {menuTree.map((cat) => {
              const catHref = `${productsBase}/${cat.slug}`;
              const label = locale === "en" ? cat.nameEn : cat.name;
              const hasMenu = cat.children.length > 0 || cat.products.length > 0;
              const hasLevel3 = cat.children.some(
                (sub) => sub.products.length > 0 || sub.children.length > 0,
              );
              return (
                <li
                  key={cat.id}
                  onMouseEnter={alignLevel2Dropdown}
                  onFocus={alignLevel2Dropdown}
                  className="group/l1 relative h-full"
                >
                  <Link
                    href={catHref}
                    className={`flex h-full items-center gap-1 whitespace-nowrap px-3.5 text-[13px] font-bold uppercase tracking-[0.03em] transition-colors ${
                      pathname.startsWith(catHref)
                        ? "bg-brand-primary text-white"
                        : "text-brand-navy hover:bg-brand-primary-light hover:text-brand-primary"
                    }`}
                  >
                    <span>{label}</span>
                    {hasMenu && <ChevronDown className="h-3.5 w-3.5 opacity-80" />}
                  </Link>

                  {hasMenu && (
                    <div
                      data-dropdown="l2"
                      className={`invisible absolute left-0 top-full z-50 min-w-[250px] translate-y-1.5 border border-t-2 border-line border-t-brand-primary bg-white py-1.5 text-ink-primary opacity-0 shadow-card transition-all duration-150 group-hover/l1:visible group-hover/l1:translate-y-0 group-hover/l1:opacity-100 ${
                        hasLevel3 ? "" : "cic-menu-scroll max-h-[calc(100vh-76px)] overflow-y-auto"
                      }`}
                    >
                      <ul>
                        {cat.children.map((sub) => {
                          const subLabel = locale === "en" ? sub.nameEn : sub.name;
                          const hasSubProds = sub.products.length > 0 || sub.children.length > 0;
                          return (
                            <li
                              key={sub.id}
                              onMouseEnter={positionLevel3Flyout}
                              onFocus={positionLevel3Flyout}
                              className="group/l2 relative"
                            >
                              <Link
                                href={`${productsBase}/${sub.slug}`}
                                className="flex items-center justify-between gap-3 px-4 py-2 text-[13px] font-medium text-brand-navy transition-colors hover:bg-brand-primary-light hover:text-brand-primary"
                              >
                                <span className="truncate">{subLabel}</span>
                                {hasSubProds && <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />}
                              </Link>
                              {hasSubProds && (
                                <div
                                  data-flyout="l3"
                                  data-flip-x="false"
                                  className="cic-menu-scroll invisible absolute left-full top-0 z-50 min-w-[230px] -translate-x-1 overflow-y-auto border border-l-2 border-line border-l-brand-primary bg-white py-1.5 opacity-0 shadow-card transition-all duration-150 data-[flip-x=true]:left-auto data-[flip-x=true]:right-full data-[flip-x=true]:translate-x-1 data-[flip-x=true]:border-l data-[flip-x=true]:border-r-2 data-[flip-x=true]:border-l-line data-[flip-x=true]:border-r-brand-primary group-hover/l2:visible group-hover/l2:translate-x-0 group-hover/l2:opacity-100"
                                >
                                  <ul>
                                    {sub.children.map((sub3) => (
                                      <li key={sub3.id}>
                                        <Link
                                          href={`${productsBase}/${sub3.slug}`}
                                          className="block px-4 py-1.5 text-[13px] text-ink-body hover:bg-brand-primary-light hover:text-brand-primary"
                                        >
                                          {locale === "en" ? sub3.nameEn : sub3.name}
                                        </Link>
                                      </li>
                                    ))}
                                    {sub.products.map((prod) => (
                                      <li key={prod.id}>
                                        <Link
                                          href={`${productsBase}/${prod.categorySlug}/${prod.slug}`}
                                          className="block px-4 py-1.5 text-[13px] text-ink-body hover:bg-brand-primary-light hover:text-brand-primary"
                                        >
                                          {locale === "en" ? prod.nameEn : prod.name}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </li>
                          );
                        })}
                        {cat.products.length > 0 && (
                          <li className="mt-1 border-t border-line pt-1">
                            {cat.products.map((prod) => (
                              <Link
                                key={prod.id}
                                href={`${productsBase}/${prod.categorySlug}/${prod.slug}`}
                                className="block px-4 py-1.5 text-[13px] text-ink-body hover:bg-brand-primary-light hover:text-brand-primary"
                              >
                                {locale === "en" ? prod.nameEn : prod.name}
                              </Link>
                            ))}
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}

            <li className="h-full">
              <Link
                href={contactHref}
                className={`flex h-full items-center whitespace-nowrap px-3.5 text-[13px] font-bold uppercase tracking-[0.03em] transition-colors ${
                  pathname.startsWith(contactHref)
                    ? "bg-brand-primary text-white"
                    : "text-brand-navy hover:bg-brand-primary-light hover:text-brand-primary"
                }`}
              >
                {t.contact}
              </Link>
            </li>
          </ul>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={buildSwitchLocaleHref(pathname, "vi")}
            aria-label="Tiếng Việt"
            title="Tiếng Việt"
            aria-current={locale === "vi" ? "page" : undefined}
            className={`inline-flex overflow-hidden rounded-[2px] transition-opacity ${
              locale === "vi"
                ? "opacity-100 ring-2 ring-brand-primary"
                : "opacity-75 ring-1 ring-line hover:opacity-100"
            }`}
          >
            <VietnamFlagIcon className="h-5 w-7" />
          </Link>
          <Link
            href={buildSwitchLocaleHref(pathname, "en")}
            aria-label="English"
            title="English"
            aria-current={locale === "en" ? "page" : undefined}
            className={`inline-flex overflow-hidden rounded-[2px] transition-opacity ${
              locale === "en"
                ? "opacity-100 ring-2 ring-brand-primary"
                : "opacity-75 ring-1 ring-line hover:opacity-100"
            }`}
          >
            <UkFlagIcon className="h-5 w-7" />
          </Link>
        </div>
      </div>

      {/* Mobile off-canvas drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-surface-dark/60"
          />
          <div className="animate-fade-in relative z-10 flex h-full w-[300px] max-w-[85vw] flex-col bg-white text-brand-navy shadow-xl">
            <div className="flex items-center justify-between bg-brand-navy px-4 py-3 text-white">
              <span className="text-[14px] font-bold uppercase tracking-[0.05em]">
                Menu
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="flex h-8 w-8 items-center justify-center hover:bg-brand-navy-light"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              method="get"
              action={searchAction}
              className="flex border-b border-line p-3"
            >
              <input
                type="search"
                name="q"
                placeholder={locale === "en" ? "Search..." : "Tìm kiếm..."}
                className="h-9 flex-1 border border-line-input bg-white px-3 text-[13px] text-ink-primary focus:border-brand-primary focus:outline-none"
              />
              <button
                type="submit"
                aria-label={t.search}
                className="flex h-9 w-9 items-center justify-center bg-brand-primary text-white hover:bg-brand-primary-hover"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
            <div className="flex-1 overflow-y-auto py-2">
              <Link
                href={prefix || "/"}
                className="flex items-center gap-2.5 px-4 py-2.5 text-[14px] font-bold text-brand-navy hover:bg-brand-primary-light hover:text-brand-primary"
              >
                <Home className="h-4 w-4 text-brand-primary" />
                <span>{locale === "en" ? "Home" : "Trang chủ"}</span>
              </Link>
              <Link
                href={newsHref}
                className="flex items-center gap-2.5 px-4 py-2.5 text-[14px] font-bold text-brand-navy hover:bg-brand-primary-light hover:text-brand-primary"
              >
                <Newspaper className="h-4 w-4 text-brand-primary" />
                <span>{t.news}</span>
              </Link>
              {menuTree.map((cat) => {
                const isOpen = expandedCatId === cat.id;
                return (
                  <div key={cat.id} className="border-t border-line">
                    <div className="flex items-center">
                      <Link
                        href={`${productsBase}/${cat.slug}`}
                        className="flex-1 px-4 py-2.5 text-[14px] font-bold text-brand-navy hover:bg-brand-primary-light hover:text-brand-primary"
                      >
                        {locale === "en" ? cat.nameEn : cat.name}
                      </Link>
                      {cat.children.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedCatId(isOpen ? null : cat.id)}
                          aria-label="Toggle submenu"
                          className="px-3 py-2.5 text-brand-navy hover:bg-surface-soft"
                        >
                          <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                      )}
                    </div>
                    {isOpen && (
                      <div className="bg-surface-soft py-1">
                        {cat.children.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`${productsBase}/${sub.slug}`}
                            className="block px-6 py-2 text-[13px] text-ink-body hover:text-brand-primary"
                          >
                            {locale === "en" ? sub.nameEn : sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <Link
                href={contactHref}
                className="flex items-center gap-2.5 border-t border-line px-4 py-2.5 text-[14px] font-bold text-brand-navy hover:bg-brand-primary-light hover:text-brand-primary"
              >
                <PhoneCall className="h-4 w-4 text-brand-primary" />
                <span>{t.contact}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
