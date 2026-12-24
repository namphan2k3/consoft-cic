"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  disabled?: boolean;
}

/**
 * Lightweight, LCP-safe progressive reveal wrapper for below-the-fold storefront sections.
 * SSR defaults to visible (`opacity: 1`); elements already in viewport stay visible immediately.
 */
export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  disabled = false,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<"idle" | "pending" | "visible">("idle");

  useEffect(() => {
    if (disabled) {
      setState("visible");
      return;
    }
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setState("visible");
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setState("visible");
      return;
    }

    setState("pending");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState("visible");
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [disabled]);

  return (
    <div
      ref={ref}
      data-reveal={state === "idle" ? undefined : state}
      style={
        state === "visible" && delayMs > 0
          ? { transitionDelay: `${delayMs}ms` }
          : undefined
      }
      className={`cic-reveal ${className}`}
    >
      {children}
    </div>
  );
}
