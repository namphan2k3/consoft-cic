import Image from "next/image";
import { getUiText } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { Partner } from "@/features/partners/schema";

interface PartnerMarqueeProps {
  locale: Locale;
  partners: Partner[];
}

export function PartnerMarquee({ locale, partners }: PartnerMarqueeProps) {
  if (partners.length === 0) return null;
  const t = getUiText(locale);

  return (
    <section className="overflow-hidden border-t border-line bg-white py-12">
      <div className="wrap mb-8 text-center">
        <h2 className="text-[26px] font-normal uppercase tracking-[0.04em] text-ink-body md:text-[32px]">
          {t.ourCustomers}
        </h2>
      </div>
      <div className="marquee-wrapper marquee-mask w-full overflow-hidden">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              data-marquee-half={copy}
              className="flex shrink-0 items-center gap-10 pr-10"
            >
              {partners.map((p) => {
                const img = (
                  <Image
                    src={p.logoUrl}
                    alt={p.name}
                    width={144}
                    height={56}
                    unoptimized
                    loading="eager"
                    decoding="async"
                    className="max-h-14 w-auto max-w-[144px] object-contain opacity-90 transition-all duration-200 hover:scale-105 hover:opacity-100"
                  />
                );
                return (
                  <div
                    key={`${copy}-${p.id}`}
                    className="flex h-14 w-[144px] shrink-0 items-center justify-center"
                  >
                    {p.websiteUrl ? (
                      <a
                        href={p.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={p.name}
                        tabIndex={copy === 1 ? -1 : undefined}
                        className="flex h-full w-full items-center justify-center"
                      >
                        {img}
                      </a>
                    ) : (
                      img
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
