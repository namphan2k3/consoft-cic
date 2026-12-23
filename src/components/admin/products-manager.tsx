"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Layers, Package, Pencil, Plus, Star, Trash2 } from "lucide-react";
import type { Category } from "@/features/categories/schema";
import type { Product } from "@/features/products/schema";
import { normalizeVietnameseText } from "@/lib/admin-labels";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminDataTable } from "./admin-data-table";
import { AdminOrderInput } from "./admin-order-input";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { ProductFeaturesModal } from "./product-features-modal";
import { ProductFormModal } from "./product-form-modal";

export function ProductsManager({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [featuredFilter, setFeaturedFilter] = useState<"all" | "featured">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [loadingEditId, setLoadingEditId] = useState<string | null>(null);
  const [featuresProduct, setFeaturesProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const categoryNameById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const filtered = useMemo(() => {
    const q = normalizeVietnameseText(search);
    return items.filter((p) => {
      if (categoryFilter !== "all" && p.categoryId !== categoryFilter) return false;
      if (featuredFilter === "featured" && !p.isFeaturedHome) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return normalizeVietnameseText(`${p.name} ${p.enData.name} ${p.code} ${p.slug}`).includes(q);
    });
  }, [items, search, categoryFilter, featuredFilter, statusFilter]);

  const openEdit = async (prod: Product) => {
    setLoadingEditId(prod.id);
    try {
      const res = await fetch(`/api/admin/products/${prod.id}`);
      const json = (await res.json()) as { ok?: boolean; item?: Product; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        throw new Error(json.error ?? "Không thể tải đầy đủ thông tin sản phẩm.");
      }
      setEditing(json.item);
      setModalOpen(true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi tải sản phẩm.", "error");
    } finally {
      setLoadingEditId(null);
    }
  };

  const patchProduct = async (
    prod: Product,
    patch: Partial<Pick<Product, "status" | "sortOrder" | "isFeaturedHome">>,
    msg: string,
  ) => {
    const prev = items;
    setBusyId(prod.id);
    setItems((cur) => cur.map((x) => (x.id === prod.id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch(`/api/admin/products/${prod.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Product; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        throw new Error(json.error ?? "Không thể cập nhật sản phẩm.");
      }
      setItems((cur) => cur.map((x) => (x.id === prod.id ? json.item! : x)));
      showToast(msg);
    } catch (err) {
      setItems(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật sản phẩm.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Không thể xóa sản phẩm.");
      }
      setItems((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      showToast(`Đã xóa sản phẩm "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa sản phẩm.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const columns: ColumnDef<Product, unknown>[] = [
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
              <p className="font-bold text-brand-navy">{p.name}</p>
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
              void patchProduct(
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
              void patchProduct(p, { sortOrder: nextOrder }, `Đã cập nhật thứ tự "${p.name}" thành ${nextOrder}.`)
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
              void patchProduct(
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
            <button
              type="button"
              title="Quản lý tính năng"
              aria-label={`Tính năng ${p.name}`}
              onClick={() => setFeaturesProduct(p)}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-primary hover:border-brand-primary hover:bg-brand-primary-light"
            >
              <Layers className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Sửa sản phẩm"
              aria-label={`Sửa ${p.name}`}
              disabled={loadingEditId === p.id}
              onClick={() => void openEdit(p)}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary disabled:opacity-40"
            >
              <Pencil className="h-4 w-4" />
            </button>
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
              onClick={() => setDeleteTarget(p)}
              className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Sản phẩm & Tính năng"
        description={`Quản lý danh sách phần mềm, mô tả, tài liệu, video và các mục tính năng (${items.length} sản phẩm).`}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm sản phẩm</span>
          </button>
        }
      />

      <AdminDataTable
        data={filtered}
        columns={columns}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo tên, mã hoặc đường dẫn..."
        toolbarExtra={
          <>
            <select
              aria-label="Lọc theo danh mục"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 max-w-[190px] appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy"
            >
              <option value="all">Tất cả danh mục</option>
              {[...categories].sort((a, b) => a.name.localeCompare(b.name, "vi")).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select
              aria-label="Lọc sản phẩm nổi bật"
              value={featuredFilter}
              onChange={(e) => setFeaturedFilter(e.target.value as "all" | "featured")}
              className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy"
            >
              <option value="all">Tất cả mức độ</option>
              <option value="featured">Chỉ nổi bật trang chủ</option>
            </select>
            <select
              aria-label="Lọc theo trạng thái"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")}
              className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="published">Đang hiển thị</option>
              <option value="draft">Đang ẩn</option>
            </select>
          </>
        }
        renderMobileCard={(p) => (
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-brand-navy">{p.name}</p>
                <p className="truncate text-[12px] text-ink-muted">
                  {categoryNameById.get(p.categoryId) ?? "Chưa phân nhóm"}
                </p>
              </div>
              <AdminStatusToggle
                status={p.status}
                disabled={busyId === p.id}
                onToggle={(next) =>
                  void patchProduct(
                    p,
                    { status: next },
                    `Đã chuyển "${p.name}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`,
                  )
                }
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <AdminOrderInput
                value={p.sortOrder}
                disabled={busyId === p.id}
                onCommit={(nextOrder) =>
                  void patchProduct(p, { sortOrder: nextOrder }, `Đã cập nhật thứ tự "${p.name}".`)
                }
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFeaturesProduct(p)}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-primary"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Tính năng</span>
                </button>
                <button
                  type="button"
                  onClick={() => void openEdit(p)}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-navy"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          </div>
        )}
      />

      <ProductFormModal
        open={modalOpen}
        editing={editing}
        categories={categories}
        onClose={() => setModalOpen(false)}
        onSaved={(saved, isEdit) => {
          setItems((cur) =>
            isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...cur],
          );
          showToast(isEdit ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm mới.");
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <ProductFeaturesModal
        product={featuresProduct}
        onClose={() => setFeaturesProduct(null)}
        onNotify={(msg, variant) => showToast(msg, variant ?? "success")}
      />

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa sản phẩm?"
        description={`Bạn chắc chắn muốn xóa sản phẩm "${deleteTarget?.name ?? ""}" cùng toàn bộ các mục tính năng của nó?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
