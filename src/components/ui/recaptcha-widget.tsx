"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/types";

interface RecaptchaWidgetProps {
  locale: Locale;
  compact?: boolean;
  resetKey?: number;
  siteKey?: string;
  onTokenChange: (token: string) => void;
}

interface GrecaptchaApi {
  ready: (cb: () => void) => void;
  render: (
    container: HTMLElement,
    params: {
      sitekey: string;
      size?: "normal" | "compact";
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => number;
  reset: (widgetId?: number) => void;
}

declare global {
  interface Window {
    grecaptcha?: GrecaptchaApi;
    __cicRecaptchaOnLoad?: () => void;
  }
}

const scriptCallbacks: Array<() => void> = [];
let scriptLoading = false;

function loadRecaptchaScript(hl: "vi" | "en", onReady: () => void): void {
  if (typeof window === "undefined") return;
  if (window.grecaptcha && typeof window.grecaptcha.render === "function") {
    window.grecaptcha.ready(onReady);
    return;
  }

  scriptCallbacks.push(onReady);
  if (scriptLoading) return;
  scriptLoading = true;

  window.__cicRecaptchaOnLoad = () => {
    const callbacks = scriptCallbacks.splice(0, scriptCallbacks.length);
    for (const cb of callbacks) {
      if (window.grecaptcha && typeof window.grecaptcha.ready === "function") {
        window.grecaptcha.ready(cb);
      } else {
        cb();
      }
    }
  };

  const existing = document.getElementById("cic-google-recaptcha-script");
  if (existing) return;

  const script = document.createElement("script");
  script.id = "cic-google-recaptcha-script";
  script.src = `https://www.google.com/recaptcha/api.js?onload=__cicRecaptchaOnLoad&render=explicit&hl=${hl}`;
  script.async = true;
  script.defer = true;
  script.onerror = () => {
    scriptLoading = false;
  };
  document.head.appendChild(script);
}

export function RecaptchaWidget({
  locale,
  compact = false,
  resetKey = 0,
  siteKey,
  onTokenChange,
}: RecaptchaWidgetProps) {
  const resolvedKey = (siteKey ?? process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "").trim();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<number | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  onTokenChangeRef.current = onTokenChange;

  useEffect(() => {
    if (!resolvedKey) return;
    let active = true;

    loadRecaptchaScript(locale === "en" ? "en" : "vi", () => {
      if (!active || !containerRef.current || !window.grecaptcha) return;
      if (widgetIdRef.current !== null) return;
      try {
        widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
          sitekey: resolvedKey,
          size: compact ? "compact" : "normal",
          callback: (token) => onTokenChangeRef.current(token),
          "expired-callback": () => onTokenChangeRef.current(""),
          "error-callback": () => onTokenChangeRef.current(""),
        });
      } catch {
        // Guard against duplicate render calls in React StrictMode
      }
    });

    return () => {
      active = false;
    };
  }, [resolvedKey, locale, compact]);

  useEffect(() => {
    if (resetKey === 0) return;
    if (widgetIdRef.current !== null && window.grecaptcha) {
      try {
        window.grecaptcha.reset(widgetIdRef.current);
      } catch {
        // ignore if widget is not yet initialized
      }
    }
    onTokenChangeRef.current("");
  }, [resetKey]);

  if (!resolvedKey) return null;

  return (
    <div
      ref={containerRef}
      className={compact ? "min-h-[144px] overflow-x-auto" : "min-h-[78px] overflow-x-auto"}
      aria-label={locale === "en" ? "Captcha verification" : "Xác minh bảo mật Captcha"}
    />
  );
}
