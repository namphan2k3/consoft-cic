"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Pencil, Trash2, Unlink } from "lucide-react";
import type { Article, ArticleCategory } from "@/features/articles/schema";
import { formatAdminDate } from "@/lib/admin-labels";
import { AdminOrderInput } from "./admin-order-input";
import { AdminStatusToggle } from "./admin-status-badge";

interface BuildArticleColumnsParams {
  catById: Map<string, ArticleCategory>;
  busyId: string | null;
  activeCategoryId: string | null;
  getPublicHref: (a: Article) => string;
  onPatch: (
    item: Article,
    patch: Partial<Pick<Article, "status" | "sortOrder" | "categoryId">>,
    msg: string,
  ) => void;
  onMoveToNews: (a: Article) => void;
  onDelete: (a: Article) => void;
}

export function buildArticleColumns({
  catById,
  busyId,
  activeCategoryId,
  getPublicHref,
  onPatch,
  onMoveToNews,
  onDelete,
}: BuildArticleColumnsParams): ColumnDef<Article, unknown>[] {
  return [
    {
      accessorKey: "title",
      header: "Bài viết",
      size: 38,
      cell: ({ row }) => {
        const a = row.original;
        return (
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`/admin/articles/${a.id}`}
                className="font-bold text-brand-navy transition-colors hover:text-brand-primary"
              >
                {a.title}
              </Link>
              {a.enData.title && (
                <span className="border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  EN
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-[12px] text-ink-muted">
              {getPublicHref(a)}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "categoryId",
      header: "Chuyên mục",
      size: 16,
      cell: ({ row }) => (
        <span className="text-[12.5px] text-ink-body">
          {catById.get(row.original.categoryId)?.name ?? "Tin tức"}
        </span>
      ),
    },
    {
      accessorKey: "publishedAt",
      header: "Ngày đăng",
      size: 11,
      cell: ({ row }) => (
        <span className="text-[12.5px] text-ink-muted">
          {formatAdminDate(row.original.publishedAt, false) || "—"}
        </span>
      ),
    },
    {
      accessorKey: "sortOrder",
      header: "Thứ tự",
      size: 11,
      cell: ({ row }) => (
        <AdminOrderInput
          value={row.original.sortOrder}
          disabled={busyId === row.original.id}
          label={`Thứ tự ${row.original.title}`}
          onCommit={(nextOrder) =>
            onPatch(
              row.original,
              { sortOrder: nextOrder },
              `Đã cập nhật thứ tự thành ${nextOrder}.`,
            )
          }
        />
      ),
    },
    {
      accessorKey: "status",
      header: "Hiển thị",
      size: 12,
      cell: ({ row }) => (
        <AdminStatusToggle
          status={row.original.status}
          disabled={busyId === row.original.id}
          label={`Trạng thái hiển thị ${row.original.title}`}
          onToggle={(next) =>
            onPatch(
              row.original,
              { status: next },
              `Đã chuyển sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`,
            )
          }
        />
      ),
    },
    {
      id: "actions",
      header: "Thao tác",
      enableSorting: false,
      size: 12,
      cell: ({ row }) => {
        const a = row.original;
        return (
          <div className="flex items-center gap-1">
            {activeCategoryId && activeCategoryId !== "1" && a.categoryId === activeCategoryId && (
              <button
                type="button"
                disabled={busyId === a.id}
                title="Chuyển về Tin tức"
                aria-label={`Chuyển ${a.title} về Tin tức`}
                onClick={() => onMoveToNews(a)}
                className="flex h-8 w-8 items-center justify-center border border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
              >
                <Unlink className="h-4 w-4" />
              </button>
            )}
            <Link
              href={`/admin/articles/${a.id}`}
              title="Sửa bài viết"
              aria-label={`Sửa ${a.title}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Pencil className="h-4 w-4" />
            </Link>
            <a
              href={getPublicHref(a)}
              target="_blank"
              rel="noopener noreferrer"
              title="Xem ngoài website"
              aria-label={`Xem ${a.title}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-ink-body hover:border-brand-primary hover:text-brand-primary"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              title="Xóa bài viết"
              aria-label={`Xóa ${a.title}`}
              onClick={() => onDelete(a)}
              className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];
}
