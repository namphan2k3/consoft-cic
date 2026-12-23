"use client";

import { CONTENT_STATUS_LABELS, type ContentStatusValue } from "@/lib/admin-labels";

export function AdminStatusBadge({ status }: { status: ContentStatusValue }) {
  const cls =
    status === "published"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-slate-200 bg-slate-100 text-slate-600";
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11.5px] font-semibold ${cls}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "published" ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      <span>{CONTENT_STATUS_LABELS[status]}</span>
    </span>
  );
}

interface AdminStatusToggleProps {
  status: ContentStatusValue;
  disabled?: boolean;
  label?: string;
  onToggle: (next: ContentStatusValue) => void;
}

export function AdminStatusToggle({
  status,
  disabled = false,
  label,
  onToggle,
}: AdminStatusToggleProps) {
  const isPublished = status === "published";
  const computedLabel =
    label ?? (isPublished ? "Đang hiển thị, bấm để ẩn" : "Đang ẩn, bấm để hiển thị");
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isPublished}
      aria-label={computedLabel}
      title={computedLabel}
      disabled={disabled}
      onClick={() => onToggle(isPublished ? "draft" : "published")}
      className={`inline-flex items-center gap-2 border px-2.5 py-1 text-[12px] font-semibold transition-colors disabled:opacity-50 ${
        isPublished
          ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isPublished ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      <span>{CONTENT_STATUS_LABELS[status]}</span>
    </button>
  );
}
