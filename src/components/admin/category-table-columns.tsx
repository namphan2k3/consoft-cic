"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Pencil, Trash2, Unlink } from "lucide-react";
import type { Category } from "@/features/categories/schema";
import { AdminOrderInput } from "./admin-order-input";
import { AdminStatusToggle } from "./admin-status-badge";

export interface CategoryTreeRow extends Category {
  depth: number;
  parentName: string;
  childCount: number;
  productCount: number;
}

interface BuildCategoryColumnsParams {
  busyId: string | null;
  activeParentId: string | null;
  onPatch: (
    cat: Category,
    patch: Partial<Pick<Category, "status" | "sortOrder" | "showProductsInMenu">>,
    msg: string,
  ) => void;
  onUnlinkParent: (cat: Category) => void;
  onDelete: (cat: Category) => void;
}

export function buildCategoryColumns({
  busyId,
  activeParentId,
  onPatch,
  onUnlinkParent,
  onDelete,
}: BuildCategoryColumnsParams): ColumnDef<CategoryTreeRow, unknown>[] {
  return [
    {
      accessorKey: "name",
      header: "Tên danh mục",
      size: 32,
      cell: ({ row }) => {
        const c = row.original;
        return (
          <div style={{ paddingLeft: `${c.depth * 18}px` }} className="min-w-0">
            <div className="flex items-center gap-1.5">
              {c.depth > 0 && <span className="text-ink-subtle">└</span>}
              <Link
                href={`/admin/categories/${c.id}`}
                className="font-bold text-brand-navy transition-colors hover:text-brand-primary"
              >
                {c.name}
              </Link>
              {c.enData.name && (
                <span className="border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  EN
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-[12px] text-ink-muted">
              /san-pham/{c.slug}
              {c.parentName ? ` · Thuộc: ${c.parentName}` : " · Danh mục gốc"}
            </p>
          </div>
        );
      },
    },
    {
      id: "links",
      header: "Liên kết",
      enableSorting: false,
      size: 16,
      cell: ({ row }) => {
        const c = row.original;
        if (c.childCount === 0 && c.productCount === 0) {
          return <span className="text-[12px] text-ink-subtle">Chưa gắn</span>;
        }
        return (
          <div className="flex flex-wrap gap-1">
            {c.childCount > 0 && (
              <Link
                href={`/admin/categories?parentId=${c.id}`}
                className="border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
              >
                {c.childCount} mục con
              </Link>
            )}
            {c.productCount > 0 && (
              <Link
                href={`/admin/products?categoryId=${c.id}`}
                className="border border-brand-primary-border bg-brand-primary-light px-1.5 py-0.5 text-[11px] font-semibold text-brand-primary hover:bg-orange-100"
              >
                {c.productCount} sản phẩm
              </Link>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "showProductsInMenu",
      header: "Menu thả xuống",
      size: 14,
      cell: ({ row }) => {
        const c = row.original;
        return (
          <button
            type="button"
            disabled={busyId === c.id}
            onClick={() =>
              onPatch(
                c,
                { showProductsInMenu: !c.showProductsInMenu },
                `Đã ${!c.showProductsInMenu ? "bật" : "tắt"} hiện sản phẩm trên menu cho "${c.name}".`,
              )
            }
            className={`border px-2 py-1 text-[11.5px] font-semibold transition-colors disabled:opacity-50 ${
              c.showProductsInMenu
                ? "border-brand-primary-border bg-brand-primary-light text-brand-primary"
                : "border-line bg-surface-soft text-ink-muted hover:text-brand-navy"
            }`}
          >
            {c.showProductsInMenu ? "Hiện SP" : "Chỉ danh mục"}
          </button>
        );
      },
    },
    {
      accessorKey: "sortOrder",
      header: "Thứ tự",
      size: 12,
      cell: ({ row }) => {
        const c = row.original;
        return (
          <AdminOrderInput
            value={c.sortOrder}
            disabled={busyId === c.id}
            label={`Thứ tự ${c.name}`}
            onCommit={(nextOrder) =>
              onPatch(c, { sortOrder: nextOrder }, `Đã cập nhật thứ tự "${c.name}" thành ${nextOrder}.`)
            }
          />
        );
      },
    },
    {
      accessorKey: "status",
      header: "Hiển thị",
      size: 13,
      cell: ({ row }) => {
        const c = row.original;
        return (
          <AdminStatusToggle
            status={c.status}
            disabled={busyId === c.id}
            label={`Trạng thái hiển thị ${c.name}`}
            onToggle={(next) =>
              onPatch(
                c,
                { status: next },
                next === "draft" && (c.productCount > 0 || c.childCount > 0)
                  ? `Đã ẩn "${c.name}" (các sản phẩm trực thuộc cũng tạm ẩn ngoài website cho tới khi bật lại).`
                  : `Đã chuyển "${c.name}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`,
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
      size: 13,
      cell: ({ row }) => {
        const c = row.original;
        const canUnlink = Boolean(activeParentId && c.parentId === activeParentId);
        return (
          <div className="flex items-center gap-1">
            {canUnlink && (
              <button
                type="button"
                disabled={busyId === c.id}
                title="Gỡ khỏi nhóm cha"
                aria-label={`Gỡ ${c.name} khỏi nhóm cha`}
                onClick={() => onUnlinkParent(c)}
                className="flex h-8 w-8 items-center justify-center border border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
              >
                <Unlink className="h-4 w-4" />
              </button>
            )}
            <Link
              href={`/admin/categories/${c.id}`}
              title="Sửa danh mục"
              aria-label={`Sửa ${c.name}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Pencil className="h-4 w-4" />
            </Link>
            <a
              href={`/san-pham/${c.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Xem ngoài website"
              aria-label={`Xem ${c.name}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-ink-body hover:border-brand-primary hover:text-brand-primary"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              title="Xóa danh mục"
              aria-label={`Xóa ${c.name}`}
              onClick={() => onDelete(c)}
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
