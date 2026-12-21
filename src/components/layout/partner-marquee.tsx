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
  // Duplicate once for seamless infinite CSS marquee loop
  const track = [...partners, ...partners];

  return (
    <section className="overflow-hidden border-t border-line bg-white py-12">
      <div className="wrap mb-8 text-center">
        <h2 className="text-[26px] font-normal uppercase tracking-[0.04em] text-ink-body md:text-[32px]">
          {t.ourCustomers}
        </h2>
      </div>
      <div className="marquee-wrapper marquee-mask w-full overflow-hidden">
        <div className="marquee-track items-center gap-12 px-6">
          {track.map((p, idx) => {
            const img = (
              <Image
                src={p.logoUrl}
                alt={p.name}
                width={180}
                height={68}
                unoptimized
                className="h-14 w-auto max-w-[170px] object-contain opacity-90 transition-all duration-200 hover:scale-105 hover:opacity-100"
              />
            );
            return (
              <div
                key={`${p.id}-${idx}`}
                className="flex shrink-0 items-center justify-center"
              >
                {p.websiteUrl ? (
                  <a
                    href={p.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={p.name}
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
      </div>
    </section>
  );
}
