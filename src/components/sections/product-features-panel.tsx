"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SafeHtml } from "@/components/ui/safe-html";
import type { Locale } from "@/lib/types";
import type { ProductFeature } from "@/features/products/schema";

interface ProductFeaturesPanelProps {
  locale: Locale;
  features: ProductFeature[];
}

function FeatureBlock({
  feature,
  locale,
}: {
  feature: ProductFeature;
  locale: Locale;
}) {
  const [subIdx, setSubIdx] = useState(0);
  const title =
    locale === "en" && feature.enData.title ? feature.enData.title : feature.title;
  const content =
    locale === "en" && feature.enData.contentHtml
      ? feature.enData.contentHtml
      : feature.contentHtml;
  const subTabs = feature.subTabs ?? [];
  const activeSub = subTabs[subIdx];

  return (
    <section
      id={`feature-${feature.id}`}
      className="scroll-mt-36 border-b border-line py-10 last:border-b-0"
    >
      <div className="mb-5 flex flex-col items-center gap-3 text-center">
        {feature.iconUrl && (
          <Image
            src={feature.iconUrl}
            alt={title}
            width={160}
            height={120}
            unoptimized
            className="max-h-28 w-auto object-contain"
          />
        )}
        <h3 className="text-[24px] font-bold text-brand-navy sm:text-[30px]">
          {title}
        </h3>
      </div>

      {content && <SafeHtml html={content} />}

      {subTabs.length > 0 && activeSub && (
        <div className="mt-6 border border-line bg-surface-soft p-4">
          <div className="mb-4 flex flex-wrap justify-center gap-2 border-b border-line pb-3">
            {subTabs.map((st, i) => {
              const stTitle = locale === "en" && st.titleEn ? st.titleEn : st.title;
              return (
                <button
                  key={`${feature.id}-sub-${i}`}
                  type="button"
                  onClick={() => setSubIdx(i)}
                  className={`px-3 py-1.5 text-[13px] font-bold transition-colors ${
                    i === subIdx
                      ? "bg-brand-primary text-white"
                      : "bg-white text-brand-navy hover:bg-brand-primary-light hover:text-brand-primary"
                  }`}
                >
                  {stTitle || `Tab ${i + 1}`}
                </button>
              );
            })}
          </div>
          <div className="text-center">
            {activeSub.imageUrl && (
              <div className="relative mx-auto max-h-[520px] overflow-hidden bg-white">
                <Image
                  src={activeSub.imageUrl}
                  alt={activeSub.title || title}
                  width={900}
                  height={520}
                  unoptimized
                  className="mx-auto max-h-[520px] w-auto object-contain"
                />
              </div>
            )}
            {(locale === "en" && activeSub.captionEn
              ? activeSub.captionEn
              : activeSub.caption) && (
              <p className="mt-3 text-[13px] italic text-ink-muted">
                {locale === "en" && activeSub.captionEn
                  ? activeSub.captionEn
                  : activeSub.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export function ProductFeaturesPanel({
  locale,
  features,
}: ProductFeaturesPanelProps) {
  const [activeId, setActiveId] = useState(features[0]?.id ?? "");

  useEffect(() => {
    if (features.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id.replace("feature-", ""));
        }
      },
      { rootMargin: "-140px 0px -60% 0px", threshold: 0.05 },
    );
    for (const f of features) {
      const el = document.getElementById(`feature-${f.id}`);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [features]);

  if (features.length === 0) {
    return (
      <p className="py-8 text-center text-ink-muted">
        {locale === "en"
          ? "Feature details are being updated."
          : "Nội dung tính năng đang được cập nhật."}
      </p>
    );
  }

  return (
    <div>
      <div className="sticky top-[104px] z-20 mb-4 border-b border-line bg-surface-soft/95 py-2.5 backdrop-blur-sm">
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 px-2">
          {features.map((f) => {
            const label = locale === "en" && f.enData.title ? f.enData.title : f.title;
            const isActive = activeId === f.id;
            return (
              <a
                key={f.id}
                href={`#feature-${f.id}`}
                onClick={() => setActiveId(f.id)}
                className={`text-[13px] font-bold transition-colors ${
                  isActive
                    ? "text-brand-primary underline underline-offset-4"
                    : "text-brand-navy hover:text-brand-primary"
                }`}
              >
                {label}
              </a>
            );
          })}
        </div>
      </div>

      <div>
        {features.map((f) => (
          <FeatureBlock key={f.id} feature={f} locale={locale} />
        ))}
      </div>
    </div>
  );
}
