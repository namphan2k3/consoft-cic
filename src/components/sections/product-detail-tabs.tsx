"use client";

import { useState } from "react";
import Image from "next/image";
import {
  BadgeDollarSign,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  Info,
  Layers,
  PlayCircle,
  type LucideIcon,
} from "lucide-react";
import { getUiText } from "@/lib/i18n";
import { extractYouTubeEmbedIds, sanitizeVideoEmbed } from "@/lib/sanitize-html";
import { SafeHtml } from "@/components/ui/safe-html";
import { LeadForm } from "@/components/ui/lead-form";
import { ProductFeaturesPanel } from "./product-features-panel";
import type { Locale } from "@/lib/types";
import type { Product, ProductFeature } from "@/features/products/schema";

interface ProductDetailTabsProps {
  locale: Locale;
  product: Product;
  features: ProductFeature[];
}

type TabKey =
  | "details"
  | "feature"
  | "compare"
  | "watch"
  | "config"
  | "try"
  | "pricing";

export function ProductDetailTabs({
  locale,
  product,
  features,
}: ProductDetailTabsProps) {
  const t = getUiText(locale);
  const [activeTab, setActiveTab] = useState<TabKey>("details");

  const name = locale === "en" && product.enData.name ? product.enData.name : product.name;
  const descriptionHtml =
    locale === "en" && product.enData.descriptionHtml
      ? product.enData.descriptionHtml
      : product.descriptionHtml;
  const systemConfigHtml =
    locale === "en" && product.enData.systemConfigHtml
      ? product.enData.systemConfigHtml
      : product.systemConfigHtml;
  const docs =
    locale === "en" && product.enData.documents.length > 0
      ? product.enData.documents
      : product.documents;
  const safeVideo = sanitizeVideoEmbed(product.videoEmbedHtml);

  const tabs: Array<{ key: TabKey; label: string; Icon: LucideIcon }> = [
    { key: "details", label: t.tabs.overview, Icon: Info },
    { key: "feature", label: t.tabs.features, Icon: Layers },
    { key: "compare", label: t.tabs.documents, Icon: FileText },
    { key: "watch", label: t.tabs.video, Icon: PlayCircle },
    { key: "config", label: t.tabs.config, Icon: Cpu },
    { key: "try", label: t.tabs.trial, Icon: Download },
    { key: "pricing", label: t.tabs.pricing, Icon: BadgeDollarSign },
  ];

  const handleSelect = (key: TabKey) => {
    setActiveTab(key);
    const el = document.getElementById("product-tabs-anchor");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div id="product-tabs-anchor" className="scroll-mt-14 bg-white">
      {/* Iconic sticky 7-tab bar matching consoft.vn */}
      <div className="sticky top-[52px] z-30 border-b border-line bg-white/95 shadow-sm backdrop-blur-sm">
        <div className="wrap flex overflow-x-auto">
          <ul
            role="tablist"
            className="flex min-w-max items-center divide-x divide-line py-3 lg:ml-auto"
          >
            {tabs.map(({ key, label, Icon }) => {
              const isActive = activeTab === key;
              return (
                <li key={key} role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelect(key)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3.5 py-1.5 text-[13.5px] font-bold transition-colors ${
                      isActive
                        ? "border-brand-primary text-brand-primary"
                        : "border-transparent text-brand-navy hover:text-brand-primary"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.9} />
                    <span>{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div key={activeTab} className="animate-fade-in wrap py-10">
        {activeTab === "details" && (
          <article id="details">
            <h2 className="mb-6 border-l-4 border-brand-primary pl-3 text-[24px] font-bold uppercase text-brand-navy">
              {t.tabs.overview}
            </h2>
            <SafeHtml html={descriptionHtml} />
          </article>
        )}

        {activeTab === "feature" && (
          <article id="feature">
            <ProductFeaturesPanel locale={locale} features={features} />
          </article>
        )}

        {activeTab === "compare" && (
          <section id="compare">
            <h2 className="mb-6 border-l-4 border-brand-primary pl-3 text-[24px] font-bold uppercase text-brand-navy">
              {t.tabs.documents}
            </h2>
            {docs.length === 0 ? (
              <p className="text-ink-muted">
                {locale === "en" ? "No documents available yet." : "Tài liệu đang được cập nhật."}
              </p>
            ) : (
              <div className="space-y-6">
                {docs.map((d, i) => (
                  <div key={`${d.filename}-${i}`} className="border border-line bg-surface-soft p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[14px] font-bold text-brand-navy">
                        <FileText className="h-4 w-4 text-brand-primary" />
                        {d.filename}
                      </span>
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link-cic inline-flex items-center gap-1.5"
                      >
                        <span>{locale === "en" ? "Open file" : "Mở tài liệu"}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    {d.type === "image" ? (
                      <Image
                        src={d.url}
                        alt={d.filename}
                        width={1000}
                        height={600}
                        unoptimized
                        className="mx-auto max-h-[700px] w-auto object-contain"
                      />
                    ) : d.type === "pdf" ? (
                      <iframe
                        src={d.url}
                        title={d.filename}
                        className="h-[640px] w-full border border-line bg-white"
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "watch" && (() => {
          const videoIds = extractYouTubeEmbedIds(product.videoEmbedHtml);
          return (
            <section id="watch">
              <h2 className="mb-6 border-l-4 border-brand-primary pl-3 text-[24px] font-bold uppercase text-brand-navy">
                {t.tabs.video}
              </h2>
              {videoIds.length > 0 ? (
                <div
                  className={
                    videoIds.length > 1
                      ? "grid gap-6 md:grid-cols-2"
                      : "mx-auto max-w-4xl"
                  }
                >
                  {videoIds.map((vid, idx) => (
                    <div
                      key={vid}
                      className="aspect-video w-full overflow-hidden border border-line bg-black"
                    >
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${vid}`}
                        title={`${name} - Video ${idx + 1}`}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ))}
                </div>
              ) : safeVideo ? (
                <div
                  className="legacy-html-content mx-auto max-w-4xl"
                  dangerouslySetInnerHTML={{ __html: safeVideo }}
                />
              ) : (
                <p className="text-ink-muted">
                  {locale === "en" ? "No video available yet." : "Video đang được cập nhật."}
                </p>
              )}
            </section>
          );
        })()}

        {activeTab === "config" && (
          <section id="config">
            <h2 className="mb-6 border-l-4 border-brand-primary pl-3 text-[24px] font-bold uppercase text-brand-navy">
              {t.tabs.config}
            </h2>
            <SafeHtml html={systemConfigHtml} />
          </section>
        )}

        {activeTab === "try" && (
          <section id="try" className="mx-auto max-w-3xl border border-t-[3px] border-line border-t-brand-primary bg-surface-soft p-6 sm:p-8">
            <h2 className="mb-5 text-[24px] font-bold uppercase text-brand-navy">
              {t.tabs.trial} — {name}
            </h2>
            <LeadForm
              locale={locale}
              leadType="trial"
              defaultSoftware={name}
              sourcePage={`product:${product.slug}#try`}
            />
          </section>
        )}

        {activeTab === "pricing" && (
          <section id="pricing" className="mx-auto max-w-3xl border border-t-[3px] border-line border-t-brand-primary bg-surface-soft p-6 sm:p-8">
            <h2 className="mb-5 text-[24px] font-bold uppercase text-brand-navy">
              {t.tabs.pricing} — {name}
            </h2>
            <LeadForm
              locale={locale}
              leadType="pricing"
              defaultSoftware={name}
              sourcePage={`product:${product.slug}#pricing`}
            />
          </section>
        )}
      </div>
    </div>
  );
}
