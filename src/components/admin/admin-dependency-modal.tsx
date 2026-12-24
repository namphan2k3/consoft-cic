"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, ExternalLink, Unlink, X } from "lucide-react";

export interface DependencyItemView {
  id: string;
  name: string;
  slug: string;
  href: string;
}

export interface DependencyGroupView {
  key: string;
  title: string;
  items: DependencyItemView[];
  unlinkLabel: string;
  viewListHref?: string;
  viewListLabel?: string;
  onUnlink: (item: DependencyItemView) => Promise<void>;
}

interface AdminDependencyModalProps {
  open: boolean;
  title: string;
  entityName: string;
  groups: DependencyGroupView[];
  busyId: string | null;
  deleting?: boolean;
  onClose: () => void;
  onConfirmDelete: () => void;
}

export function AdminDependencyModal({
  open,
  title,
  entityName,
  groups,
  busyId,
  deleting = false,
  onClose,
  onConfirmDelete,
}: AdminDependencyModalProps) {
  if (!open || typeof document === "undefined") return null;

  const nonEmptyGroups = groups.filter((g) => g.items.length > 0);
  const totalRemaining = groups.reduce((sum, g) => sum + g.items.length, 0);

  return createPortal(
    <div
      className="fixed inset-0 z-[115] !m-0 flex items-center justify-center bg-brand-navy/60 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dep-title"
      onClick={() => {
        if (!busyId && !deleting) onClose();
      }}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col border border-t-[3px] border-line border-t-brand-primary bg-white shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-6 py-4">
          <div className="flex items-start gap-2.5">
            <span
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center ${
                totalRemaining > 0
                  ? "bg-amber-50 text-amber-600"
                  : "bg-emerald-50 text-emerald-600"
              }`}
            >
              {totalRemaining > 0 ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </span>
            <div>
              <h3 id="admin-dep-title" className="text-[17px] font-bold text-brand-navy">
                {title}
              </h3>
              <p className="mt-0.5 text-[13px] text-ink-muted">
                {totalRemaining > 0
                  ? `“${entityName}” đang liên kết với ${totalRemaining} mục. Bấm “Gỡ liên kết” bên dưới hoặc mở từng mục để chỉnh trước khi xóa.`
                  : `Đã gỡ toàn bộ liên kết của “${entityName}”. Bạn có thể xóa ngay.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={Boolean(busyId) || deleting}
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="text-ink-subtle hover:text-brand-navy disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-4">
          {totalRemaining === 0 ? (
            <div className="border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold text-emerald-800">
              Đã gỡ toàn bộ liên kết — bạn có thể xóa ngay.
            </div>
          ) : (
            nonEmptyGroups.map((group) => (
              <section key={group.key} className="border border-line bg-surface-soft">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-white px-4 py-2.5">
                  <h4 className="text-[13.5px] font-bold text-brand-navy">
                    {group.title} ({group.items.length})
                  </h4>
                  {group.viewListHref && (
                    <Link
                      href={group.viewListHref}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-primary hover:underline"
                    >
                      <span>{group.viewListLabel ?? "Mở danh sách để gỡ hàng loạt →"}</span>
                    </Link>
                  )}
                </div>
                <ul className="divide-y divide-line">
                  {group.items.map((item) => {
                    const isBusy = busyId === `${group.key}:${item.id}`;
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <Link
                            href={item.href}
                            onClick={onClose}
                            className="inline-flex max-w-full items-center gap-1 font-semibold text-brand-navy transition-colors hover:text-brand-primary"
                          >
                            <span className="truncate">{item.name}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                          </Link>
                          <p className="truncate text-[11.5px] text-ink-muted">/{item.slug}</p>
                        </div>
                        <button
                          type="button"
                          disabled={Boolean(busyId) || deleting}
                          onClick={() => void group.onUnlink(item)}
                          className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy transition-colors hover:border-brand-primary hover:text-brand-primary disabled:opacity-50"
                        >
                          <Unlink className="h-3.5 w-3.5" />
                          <span>{isBusy ? "Đang gỡ..." : group.unlinkLabel}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-surface-soft px-6 py-3.5">
          <button
            type="button"
            disabled={Boolean(busyId) || deleting}
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center border border-line-input bg-white px-4 text-[13.5px] font-semibold text-brand-navy hover:bg-white/80 disabled:opacity-50"
          >
            Đóng
          </button>
          <button
            type="button"
            disabled={totalRemaining > 0 || Boolean(busyId) || deleting}
            onClick={onConfirmDelete}
            className="inline-flex h-10 items-center justify-center bg-red-600 px-4 text-[13.5px] font-bold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {deleting ? "Đang xóa..." : "Xóa ngay"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
