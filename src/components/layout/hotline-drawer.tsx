"use client";

import { useEffect, useState } from "react";
import { ChevronsLeft, ChevronsRight, Mail, Phone, PhoneCall } from "lucide-react";
import { ZaloIcon } from "@/components/ui/brand-icons";
import { getUiText } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import type { SupportContact } from "@/features/supports/schema";

interface HotlineDrawerProps {
  locale: Locale;
  north: SupportContact[];
  south: SupportContact[];
}

function ContactRow({ sp }: { sp: SupportContact }) {
  return (
    <li className="flex items-center justify-between gap-2 border-b border-line py-2 last:border-b-0">
      <div className="min-w-0 text-[13px]">
        <p className="truncate font-bold text-brand-navy">{sp.fullName}</p>
        <a
          href={sp.phoneHref}
          className="inline-flex items-center gap-1 text-brand-primary hover:underline"
        >
          <Phone className="h-3.5 w-3.5 shrink-0" />
          <span>{sp.phone}</span>
        </a>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {sp.zalo && (
          <a
            href={sp.zalo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat Zalo ${sp.fullName}`}
            title="Zalo"
            className="inline-flex h-7 w-7 items-center justify-center transition-transform hover:scale-105"
          >
            <ZaloIcon className="h-7 w-7" />
          </a>
        )}
        {sp.email && (
          <a
            href={`mailto:${sp.email}`}
            aria-label={`Email ${sp.fullName}`}
            title={sp.email}
            className="flex h-7 w-7 items-center justify-center bg-surface-soft text-brand-navy transition-colors hover:bg-brand-primary hover:text-white"
          >
            <Mail className="h-4 w-4" />
          </a>
        )}
      </div>
    </li>
  );
}

export function HotlineDrawer({ locale, north, south }: HotlineDrawerProps) {
  const t = getUiText(locale);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onFloatingOpen = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail !== "hotline") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("cic:floating-open", onFloatingOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("cic:floating-open", onFloatingOpen);
    };
  }, []);

  const handleOpen = () => {
    window.dispatchEvent(new CustomEvent("cic:floating-open", { detail: "hotline" }));
    setOpen(true);
  };

  return (
    <div className="fixed bottom-[100px] right-0 z-[45]">
      {!open ? (
        <button
          type="button"
          onClick={handleOpen}
          className="flex w-[56px] flex-col items-center gap-0.5 bg-brand-primary px-1.5 py-2.5 text-[10px] font-bold uppercase tracking-[0.04em] text-white shadow-card transition-all duration-150 hover:-translate-x-0.5 hover:bg-brand-primary-hover"
          aria-expanded={open}
        >
          <span>{t.hotlineTitle}</span>
          <ChevronsLeft className="h-4 w-4" />
        </button>
      ) : (
        <div className="animate-slide-in-right w-[290px] max-w-[90vw] border border-t-[3px] border-line border-t-brand-primary bg-white shadow-card">
          <div className="flex items-center justify-between bg-brand-navy px-3.5 py-2.5 text-white">
            <span className="inline-flex items-center gap-2 text-[13px] font-bold uppercase">
              <PhoneCall className="h-4 w-4 text-brand-primary-border" />
              {t.onlineSupport}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close hotline"
              title="Đóng"
              className="p-0.5 hover:text-brand-primary-border"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-[calc(100vh-190px)] overflow-y-auto p-3.5">
            {north.length > 0 && (
              <div className="mb-3">
                <h4 className="mb-1 text-[12px] font-bold uppercase text-brand-primary">
                  {t.northSale}
                </h4>
                <ul>
                  {north.map((sp) => (
                    <ContactRow key={sp.id} sp={sp} />
                  ))}
                </ul>
              </div>
            )}
            {south.length > 0 && (
              <div>
                <h4 className="mb-1 text-[12px] font-bold uppercase text-brand-primary">
                  {t.southSale}
                </h4>
                <ul>
                  {south.map((sp) => (
                    <ContactRow key={sp.id} sp={sp} />
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
