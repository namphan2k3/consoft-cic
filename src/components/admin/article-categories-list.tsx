"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { ArticleCategory } from "@/features/articles/schema";
import { AdminOrderInput } from "./admin-order-input";
import { AdminStatusToggle } from "./admin-status-badge";

interface ArticleCategoriesListProps {
  categories: ArticleCategory[];
  busyId: string | null;
  onPatch: (
    cat: ArticleCategory,
    patch: Partial<Pick<ArticleCategory, "status" | "sortOrder">>,
    msg: string,
  ) => void;
  onEdit: (cat: ArticleCategory) => void;
  onDelete: (cat: ArticleCategory) => void;
}

export function ArticleCategoriesList({
  categories,
  busyId,
  onPatch,
  onEdit,
  onDelete,
}: ArticleCategoriesListProps) {
  return (
    <div className="divide-y divide-line border border-line bg-white">
      {categories.map((c) => (
        <div
          key={c.id}
          className="flex flex-wrap items-center justify-between gap-3 p-4"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-brand-navy">{c.name}</span>
              <span
                className={`border px-2 py-0.5 text-[11px] font-semibold ${
                  c.isNewsRoot
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-brand-primary-border bg-brand-primary-light text-brand-primary"
                }`}
              >
                {c.isNewsRoot ? "Nhóm Tin tức" : "Nhóm Giới thiệu"}
              </span>
            </div>
            <p className="mt-0.5 text-[12px] text-ink-muted">
              /{c.slug}
              {c.enData.name ? ` · EN: ${c.enData.name}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <AdminOrderInput
              value={c.sortOrder}
              disabled={busyId === c.id}
              label={`Thứ tự ${c.name}`}
              onCommit={(nextOrder) =>
                onPatch(c, { sortOrder: nextOrder }, `Đã cập nhật thứ tự "${c.name}".`)
              }
            />
            <AdminStatusToggle
              status={c.status}
              disabled={busyId === c.id}
              label={`Hiển thị ${c.name}`}
              onToggle={(next) =>
                onPatch(c, { status: next }, `Đã cập nhật trạng thái "${c.name}".`)
              }
            />
            <button
              type="button"
              title="Sửa chuyên mục"
              aria-label={`Sửa chuyên mục ${c.name}`}
              onClick={() => onEdit(c)}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={c.id === "1"}
              title={
                c.id === "1"
                  ? "Không thể xóa chuyên mục gốc Tin tức"
                  : "Xóa chuyên mục"
              }
              aria-label={`Xóa chuyên mục ${c.name}`}
              onClick={() => onDelete(c)}
              className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
