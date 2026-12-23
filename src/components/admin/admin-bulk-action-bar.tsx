"use client";

import { CheckSquare, X } from "lucide-react";

export interface BulkActionItem {
  label: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}

interface AdminBulkActionBarProps {
  selectedCount: number;
  actions: BulkActionItem[];
  onClear: () => void;
  busy?: boolean;
}

export function AdminBulkActionBar({
  selectedCount,
  actions,
  onClear,
  busy = false,
}: AdminBulkActionBarProps) {
  if (selectedCount <= 0) return null;

  return (
    <div
      role="region"
      aria-label="Thao tác hàng loạt"
      className="flex flex-wrap items-center justify-between gap-2.5 border-b border-brand-primary-border bg-brand-primary-light px-4 py-2.5"
    >
      <div className="inline-flex items-center gap-2 text-[13px] font-bold text-brand-navy">
        <CheckSquare className="h-4 w-4 text-brand-primary" />
        <span>Đã chọn {selectedCount.toLocaleString("vi-VN")} mục</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {actions.map((act) => (
          <button
            key={act.label}
            type="button"
            disabled={busy || act.disabled}
            onClick={act.onClick}
            className={`h-8 border px-3 text-[12px] font-semibold transition-colors disabled:opacity-50 ${
              act.danger
                ? "border-red-300 bg-white text-red-700 hover:border-red-600 hover:bg-red-50"
                : "border-line-input bg-white text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            }`}
          >
            {act.label}
          </button>
        ))}
        <button
          type="button"
          disabled={busy}
          onClick={onClear}
          className="inline-flex h-8 items-center gap-1 border border-transparent px-2 text-[12px] font-semibold text-ink-muted hover:text-brand-navy disabled:opacity-50"
        >
          <X className="h-3.5 w-3.5" />
          <span>Bỏ chọn</span>
        </button>
      </div>
    </div>
  );
}
