"use client";

import Link from "next/link";

interface AdminEditorActionsProps {
  cancelHref: string;
  formId: string;
  busy: boolean;
  primaryLabel: string;
  onSaveAndClose: () => void;
  onSaveStay: () => void;
}

export function AdminEditorActions({
  cancelHref,
  formId,
  busy,
  primaryLabel,
  onSaveAndClose,
  onSaveStay,
}: AdminEditorActionsProps) {
  return (
    <>
      <Link
        href={cancelHref}
        className="inline-flex h-10 items-center border border-line-input bg-white px-4 text-[13.5px] font-semibold text-brand-navy transition-colors hover:bg-surface-soft"
      >
        Hủy bỏ
      </Link>
      <button
        type="submit"
        form={formId}
        disabled={busy}
        onClick={onSaveAndClose}
        className="inline-flex h-10 items-center border border-brand-primary-border bg-white px-4 text-[13.5px] font-semibold text-brand-primary transition-colors hover:bg-brand-primary-light disabled:opacity-50"
      >
        {busy ? "Đang lưu..." : "Lưu & Đóng"}
      </button>
      <button
        type="submit"
        form={formId}
        disabled={busy}
        onClick={onSaveStay}
        className="btn-cic min-h-[40px] px-5 py-2 text-[13.5px] disabled:opacity-50"
      >
        {busy ? "Đang lưu..." : primaryLabel}
      </button>
    </>
  );
}
