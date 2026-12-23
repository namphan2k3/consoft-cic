"use client";

import Link from "next/link";
import { ArrowLeft, Link2, Unlink, X } from "lucide-react";

interface AdminLinkageBannerProps {
  message: string;
  count: number;
  unlinkLabel?: string;
  busy?: boolean;
  backHref?: string;
  backLabel?: string;
  onUnlinkAll?: () => void;
  onClearFilter: () => void;
}

export function AdminLinkageBanner({
  message,
  count,
  unlinkLabel,
  busy = false,
  backHref,
  backLabel,
  onUnlinkAll,
  onClearFilter,
}: AdminLinkageBannerProps) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 border border-amber-300 bg-amber-50 px-4 py-3 text-[13px]"
    >
      <div className="flex min-w-0 items-center gap-2 font-semibold text-brand-navy">
        <Link2 className="h-4 w-4 shrink-0 text-amber-700" />
        <span className="truncate">{message}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {onUnlinkAll && unlinkLabel && count > 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={onUnlinkAll}
            className="inline-flex h-8 items-center gap-1.5 border border-amber-500 bg-white px-3 text-[12px] font-bold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50"
          >
            <Unlink className="h-3.5 w-3.5" />
            <span>{busy ? "Đang gỡ..." : unlinkLabel}</span>
          </button>
        )}
        {backHref && backLabel && (
          <Link
            href={backHref}
            className="inline-flex h-8 items-center gap-1 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </Link>
        )}
        <button
          type="button"
          onClick={onClearFilter}
          className="inline-flex h-8 items-center gap-1 border border-line bg-white px-2.5 text-[12px] font-semibold text-ink-body hover:text-brand-navy"
        >
          <X className="h-3.5 w-3.5" />
          <span>Bỏ lọc</span>
        </button>
      </div>
    </div>
  );
}
