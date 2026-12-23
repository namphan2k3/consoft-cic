"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { getUiText } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { Banner } from "@/features/banners/schema";

interface HeroSliderProps {
  locale: Locale;
  slides: Banner[];
}

function normalizeSlideLink(link: string, locale: Locale): string {
  if (!link) return locale === "en" ? "/en/products" : "/san-pham";
  if (link.startsWith("http://") || link.startsWith("https://")) return link;
  const clean = link.startsWith("/") ? link : `/${link}`;
  return clean;
}

export function HeroSlider({ locale, slides }: HeroSliderProps) {
  const t = getUiText(locale);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  if (slides.length === 0) return null;

  const current = slides[index];
  const rawDesc =
    locale === "en" && current.enData.description
      ? current.enData.description
      : current.description;
  const cleanDesc = rawDesc.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const title =
    locale === "en" && current.enData.title ? current.enData.title : current.title;
  const showDesc =
    Boolean(cleanDesc) &&
    cleanDesc.toLowerCase() !== title.trim().toLowerCase();
  const href = normalizeSlideLink(current.linkUrl, locale);

  const goPrev = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured banners"
      className="relative h-[320px] w-full overflow-hidden bg-brand-navy sm:h-[380px] md:h-[420px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") goPrev();
        if (e.key === "ArrowRight") goNext();
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) >= 45) {
          if (delta < 0) goNext();
          else goPrev();
        }
      }}
    >
      {slides.map((slide, i) => {
        const isActive = i === index;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-500 ${
              isActive ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <div
              key={`${slide.id}-${isActive ? "active" : "idle"}`}
              className={`relative h-full w-full ${isActive ? "animate-ken-burns" : ""}`}
            >
              <Image
                src={slide.imageUrl}
                alt={slide.title || "CIC Consoft banner"}
                fill
                unoptimized
                priority={i === 0}
                className="object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-brand-navy/65 via-brand-navy/25 to-transparent" />
          </div>
        );
      })}

      <div className="wrap relative z-10 flex h-full items-center">
        <div
          key={current.id}
          className="animate-hero-fade-up max-w-xl px-12 text-white sm:px-14"
        >
          {title && (
            <h2 className="mb-3 text-[24px] font-bold leading-tight drop-shadow-sm sm:text-[32px]">
              {title}
            </h2>
          )}
          {showDesc && (
            <p className="mb-6 text-[15px] leading-relaxed text-white/95 sm:text-[18px]">
              {cleanDesc}
            </p>
          )}
          <Link href={href} className="btn-cic group/cta inline-flex items-center gap-2">
            <span>{t.viewDetail}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover/cta:translate-x-1" />
          </Link>
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label={t.prev}
            className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-brand-navy/60 text-white transition-colors hover:bg-brand-primary"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={t.next}
            className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-brand-navy/60 text-white transition-colors hover:bg-brand-primary"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={`h-3 w-3 rounded-full border-2 border-white transition-colors ${
                  i === index ? "bg-brand-primary" : "bg-transparent hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
