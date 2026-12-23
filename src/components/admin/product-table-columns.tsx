"use client";

import Image from "next/image";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Layers, Package, Pencil, Star, Trash2, Unlink } from "lucide-react";
import type { Product } from "@/features/products/schema";
import { AdminOrderInput } from "./admin-order-input";
import { AdminStatusToggle } from "./admin-status-badge";

interface BuildProductColumnsParams {
  categoryNameById: Map<string, string>;
  busyId: string | null;
  activeCategoryId: string | null;
  onPatch: (
    prod: Product,
    patch: Partial<Pick<Product, "status" | "sortOrder" | "isFeaturedHome" | "categoryId">>,
    msg: string,
  ) => void;
  onUnlinkCategory: (prod: Product) => void;
  onDelete: (prod: Product) => void;
}

export function buildProductColumns({
  categoryNameById,
  busyId,
  activeCategoryId,
  onPatch,
  onUnlinkCategory,
  onDelete,
}: BuildProductColumnsParams): ColumnDef<Product, unknown>[] {
  return [
    {
      accessorKey: "name",
      header: "Sản phẩm",
      size: 32,
      cell: ({ row }) => {
        const p = row.original;
        return (
          <div className="flex items-start gap-2.5">
            <div className="relative flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden border border-line bg-surface-soft">
              {p.imageUrl ? (
                <Image src={p.imageUrl} alt={p.name} fill unoptimized className="object-contain p-0.5" />
              ) : (
                <Package className="h-4 w-4 text-ink-subtle" />
              )}
            </div>
            <div className="min-w-0">
              <Link
                href={`/admin/products/${p.id}`}
                className="font-bold text-brand-navy transition-colors hover:text-brand-primary"
              >
                {p.name}
              </Link>
              <p className="truncate text-[12px] text-ink-muted">
                {p.code ? `${p.code} · ` : ""}/{p.categorySlug}/{p.slug}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "categorySlug",
      header: "Danh mục",
      size: 16,
      cell: ({ row }) => (
        <span className="text-[12.5px] text-ink-body">
          {categoryNameById.get(row.original.categoryId) ?? "Chưa phân nhóm"}
        </span>
      ),
    },
    {
      accessorKey: "isFeaturedHome",
      header: "Nổi bật",
      size: 10,
      cell: ({ row }) => {
        const p = row.original;
        return (
          <button
            type="button"
            disabled={busyId === p.id}
            aria-label={`Nổi bật ${p.name}`}
            title={p.isFeaturedHome ? "Đang hiện ở trang chủ" : "Bấm để ghim trang chủ"}
            onClick={() =>
              onPatch(
                p,
                { isFeaturedHome: !p.isFeaturedHome },
                `Đã ${!p.isFeaturedHome ? "ghim" : "bỏ ghim"} "${p.name}" khỏi Sản phẩm nổi bật.`,
              )
            }
            className={`inline-flex h-8 items-center gap-1 border px-2 text-[12px] font-semibold transition-colors disabled:opacity-50 ${
              p.isFeaturedHome
                ? "border-brand-primary-border bg-brand-primary-light text-brand-primary"
                : "border-line bg-surface-soft text-ink-muted hover:text-brand-navy"
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${p.isFeaturedHome ? "fill-brand-primary" : ""}`} />
          </button>
        );
      },
    },
    {
      accessorKey: "sortOrder",
      header: "Thứ tự",
      size: 12,
      cell: ({ row }) => {
        const p = row.original;
        return (
          <AdminOrderInput
            value={p.sortOrder}
            disabled={busyId === p.id}
            label={`Thứ tự ${p.name}`}
            onCommit={(nextOrder) =>
              onPatch(p, { sortOrder: nextOrder }, `Đã cập nhật thứ tự "${p.name}" thành ${nextOrder}.`)
            }
          />
        );
      },
    },
    {
      accessorKey: "status",
      header: "Hiển thị",
      size: 15,
      cell: ({ row }) => {
        const p = row.original;
        return (
          <AdminStatusToggle
            status={p.status}
            disabled={busyId === p.id}
            label={`Trạng thái hiển thị ${p.name}`}
            onToggle={(next) =>
              onPatch(
                p,
                { status: next },
                `Đã chuyển "${p.name}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`,
              )
            }
          />
        );
      },
    },
    {
      id: "actions",
      header: "Thao tác",
      enableSorting: false,
      size: 15,
      cell: ({ row }) => {
        const p = row.original;
        return (
          <div className="flex items-center gap-1">
            {activeCategoryId && p.categoryId === activeCategoryId && (
              <button
                type="button"
                disabled={busyId === p.id}
                title="Gỡ khỏi danh mục"
                aria-label={`Gỡ ${p.name} khỏi danh mục`}
                onClick={() => onUnlinkCategory(p)}
                className="flex h-8 w-8 items-center justify-center border border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
              >
                <Unlink className="h-4 w-4" />
              </button>
            )}
            <Link
              href={`/admin/products/${p.id}/features`}
              title="Quản lý tính năng"
              aria-label={`Tính năng ${p.name}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-primary hover:border-brand-primary hover:bg-brand-primary-light"
            >
              <Layers className="h-4 w-4" />
            </Link>
            <Link
              href={`/admin/products/${p.id}`}
              title="Sửa sản phẩm"
              aria-label={`Sửa ${p.name}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Pencil className="h-4 w-4" />
            </Link>
            <a
              href={`/san-pham/${p.categorySlug}/${p.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Xem ngoài website"
              aria-label={`Xem ${p.name}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-ink-body hover:border-brand-primary hover:text-brand-primary"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              title="Xóa sản phẩm"
              aria-label={`Xóa ${p.name}`}
              onClick={() => onDelete(p)}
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
