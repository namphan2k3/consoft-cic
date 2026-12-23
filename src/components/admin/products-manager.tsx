"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Layers, Pencil, Plus, Trash2, Unlink } from "lucide-react";
import type { Category } from "@/features/categories/schema";
import type { Product } from "@/features/products/schema";
import { normalizeVietnameseText } from "@/lib/admin-labels";
import { AdminBulkActionBar } from "./admin-bulk-action-bar";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminDataTable } from "./admin-data-table";
import { AdminLinkageBanner } from "./admin-linkage-banner";
import { AdminOrderInput } from "./admin-order-input";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { buildProductColumns } from "./product-table-columns";

export function ProductsManager({
  initialProducts,
  categories,
  initialCategoryFilter = "all",
}: {
  initialProducts: Product[];
  categories: Category[];
  initialCategoryFilter?: string;
}) {
  const router = useRouter();
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(initialCategoryFilter);
  const [featuredFilter, setFeaturedFilter] = useState<"all" | "featured">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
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

  const patchProduct = async (
    prod: Product,
    patch: Partial<Pick<Product, "status" | "sortOrder" | "isFeaturedHome" | "categoryId">>,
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
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.id);
        return next;
      });
      showToast(`Đã xóa sản phẩm "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa sản phẩm.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkAction = async (
    action: "publish" | "draft" | "delete" | "unlink_category",
    explicitIds?: string[],
  ) => {
    const ids = explicitIds ?? Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/products/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, action }),
      });
      const json = (await res.json()) as { ok?: boolean; affected?: number; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Thao tác hàng loạt thất bại.");
      const idSet = new Set(ids);
      if (action === "delete") {
        setItems((cur) => cur.filter((x) => !idSet.has(x.id)));
        setBulkDeleteOpen(false);
        showToast(`Đã xóa ${json.affected ?? ids.length} sản phẩm.`);
      } else if (action === "unlink_category") {
        setItems((cur) =>
          cur.map((x) => (idSet.has(x.id) ? { ...x, categoryId: "0", categorySlug: "sp-khac" } : x)),
        );
        showToast(`Đã gỡ ${json.affected ?? ids.length} sản phẩm khỏi danh mục.`);
      } else {
        const status = action === "publish" ? "published" : "draft";
        setItems((cur) => cur.map((x) => (idSet.has(x.id) ? { ...x, status } : x)));
        showToast(`Đã chuyển ${json.affected ?? ids.length} sản phẩm sang ${status === "published" ? "Đang hiển thị" : "Đang ẩn"}.`);
      }
      setSelectedIds(new Set());
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi thao tác hàng loạt.", "error");
    } finally {
      setBulkBusy(false);
    }
  };

  const activeCategory =
    categoryFilter !== "all" ? categories.find((c) => c.id === categoryFilter) ?? null : null;

  const columns = buildProductColumns({
    categoryNameById,
    busyId,
    activeCategoryId: activeCategory?.id ?? null,
    onPatch: (prod, patch, msg) => void patchProduct(prod, patch, msg),
    onUnlinkCategory: (prod) =>
      void patchProduct(prod, { categoryId: "0" }, `Đã gỡ "${prod.name}" khỏi danh mục.`),
    onDelete: (prod) => setDeleteTarget(prod),
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Sản phẩm & Tính năng"
        description={`Quản lý danh sách phần mềm, mô tả, tài liệu, video và các mục tính năng (${items.length} sản phẩm).`}
        actions={
          <Link
            href="/admin/products/new"
            className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm sản phẩm</span>
          </Link>
        }
      />

      {activeCategory && (
        <AdminLinkageBanner
          message={`Đang lọc ${filtered.length} sản phẩm liên kết với danh mục “${activeCategory.name}”`}
          count={filtered.length}
          unlinkLabel="Gỡ tất cả khỏi danh mục này"
          busy={bulkBusy}
          backHref="/admin/categories"
          backLabel="Về danh mục"
          onUnlinkAll={() =>
            void handleBulkAction(
              "unlink_category",
              filtered.map((p) => p.id),
            )
          }
          onClearFilter={() => {
            setCategoryFilter("all");
            router.replace("/admin/products");
          }}
        />
      )}

      <AdminDataTable
        data={filtered}
        columns={columns}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo tên, mã hoặc đường dẫn..."
        getRowId={(p) => p.id}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        bulkBar={
          <AdminBulkActionBar
            selectedCount={selectedIds.size}
            busy={bulkBusy}
            onClear={() => setSelectedIds(new Set())}
            actions={[
              { label: "Hiển thị", onClick: () => void handleBulkAction("publish") },
              { label: "Ẩn", onClick: () => void handleBulkAction("draft") },
              ...(activeCategory
                ? [{ label: "Gỡ khỏi danh mục", onClick: () => void handleBulkAction("unlink_category") }]
                : []),
              { label: "Xóa đã chọn", danger: true, onClick: () => setBulkDeleteOpen(true) },
            ]}
          />
        }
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
                {activeCategory && p.categoryId === activeCategory.id && (
                  <button
                    type="button"
                    onClick={() => void patchProduct(p, { categoryId: "0" }, `Đã gỡ "${p.name}" khỏi danh mục.`)}
                    className="inline-flex h-8 items-center gap-1 border border-amber-400 bg-amber-50 px-2 text-[12px] font-semibold text-amber-800"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                    <span>Gỡ DM</span>
                  </button>
                )}
                <Link
                  href={`/admin/products/${p.id}/features`}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-primary"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Tính năng</span>
                </Link>
                <Link
                  href={`/admin/products/${p.id}`}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-navy"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </Link>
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

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa sản phẩm?"
        description={`Bạn chắc chắn muốn xóa sản phẩm "${deleteTarget?.name ?? ""}" cùng toàn bộ các mục tính năng của nó?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <AdminConfirmDialog
        open={bulkDeleteOpen}
        title={`Xóa ${selectedIds.size} sản phẩm đã chọn?`}
        description="Toàn bộ sản phẩm và tính năng kèm theo sẽ bị xóa vĩnh viễn."
        busy={bulkBusy}
        onCancel={() => setBulkDeleteOpen(false)}
        onConfirm={() => void handleBulkAction("delete")}
      />
    </div>
  );
}
