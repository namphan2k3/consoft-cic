"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, Unlink } from "lucide-react";
import type { Category } from "@/features/categories/schema";
import { normalizeVietnameseText } from "@/lib/admin-labels";
import { AdminBulkActionBar } from "./admin-bulk-action-bar";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminDataTable } from "./admin-data-table";
import { AdminDependencyModal } from "./admin-dependency-modal";
import { AdminLinkageBanner } from "./admin-linkage-banner";
import { AdminOrderInput } from "./admin-order-input";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { buildCategoryColumns } from "./category-table-columns";
import {
  buildCategoryDepGroups,
  buildCategoryFlatTree,
  type CategoryDependencyState,
} from "./category-manager-helpers";

export function CategoriesManager({
  initialCategories,
  productCountsByCategoryId,
  initialParentFilter = "all",
}: {
  initialCategories: Category[];
  productCountsByCategoryId: Record<string, number>;
  initialParentFilter?: string;
}) {
  const router = useRouter();
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<Category[]>(initialCategories);
  const [productCounts, setProductCounts] = useState<Record<string, number>>(
    productCountsByCategoryId,
  );
  const [search, setSearch] = useState("");
  const [parentFilter, setParentFilter] = useState<string>(initialParentFilter);
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [depState, setDepState] = useState<CategoryDependencyState | null>(null);
  const [depBusyId, setDepBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const activeParent =
    parentFilter !== "all" && parentFilter !== "root"
      ? items.find((c) => c.id === parentFilter) ?? null
      : null;

  const flatRows = useMemo(() => {
    const tree = buildCategoryFlatTree(items, productCounts);
    const q = normalizeVietnameseText(search);
    return tree.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (parentFilter === "root" && c.parentId !== null) return false;
      if (parentFilter !== "all" && parentFilter !== "root" && c.parentId !== parentFilter) {
        return false;
      }
      if (!q) return true;
      return normalizeVietnameseText(`${c.name} ${c.enData.name} ${c.slug}`).includes(q);
    });
  }, [items, productCounts, search, parentFilter, statusFilter]);

  const patchCategory = async (
    cat: Category,
    patch: Partial<Pick<Category, "status" | "sortOrder" | "showProductsInMenu" | "parentId">>,
    successMsg: string,
  ) => {
    const prev = items;
    setBusyId(cat.id);
    setItems((cur) => cur.map((x) => (x.id === cat.id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Category; error?: string };
      if (!res.ok || !json.ok || !json.item) throw new Error(json.error ?? "Không thể cập nhật danh mục.");
      setItems((cur) => cur.map((x) => (x.id === cat.id ? json.item! : x)));
      showToast(successMsg);
      router.refresh();
    } catch (err) {
      setItems(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật danh mục.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const executeDelete = async (target: Category) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/categories/${target.id}`, { method: "DELETE" });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        dependencies?: {
          children: CategoryDependencyState["children"];
          products: CategoryDependencyState["products"];
        };
      };
      if (res.status === 409 && json.dependencies) {
        setDeleteTarget(null);
        setDepState({ target, ...json.dependencies });
        return;
      }
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa danh mục.");
      setItems((cur) => cur.filter((x) => x.id !== target.id));
      setSelectedIds((prev) => { const n = new Set(prev); n.delete(target.id); return n; });
      setDeleteTarget(null);
      setDepState(null);
      showToast(`Đã xóa danh mục "${target.name}".`);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa danh mục.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkAction = async (action: "publish" | "draft" | "delete") => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/categories/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, action }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        affected?: number;
        error?: string;
        blocked?: Array<{
          id: string;
          name: string;
          error: string;
          dependencies: { children: CategoryDependencyState["children"]; products: CategoryDependencyState["products"] };
        }>;
      };
      if (res.status === 409 && json.blocked?.length) {
        const first = json.blocked[0];
        const target = items.find((c) => c.id === first.id);
        setBulkDeleteOpen(false);
        if (target) setDepState({ target, ...first.dependencies });
        showToast(first.error, "error");
        return;
      }
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Thao tác hàng loạt thất bại.");
      if (action === "delete") {
        const blockedIds = new Set((json.blocked ?? []).map((b) => b.id));
        const deletedIds = new Set(ids.filter((id) => !blockedIds.has(id)));
        setItems((cur) => cur.filter((x) => !deletedIds.has(x.id)));
        setBulkDeleteOpen(false);
        if (json.blocked && json.blocked.length > 0) {
          const first = json.blocked[0];
          const target = items.find((c) => c.id === first.id);
          if (target) setDepState({ target, ...first.dependencies });
          showToast(`Đã xóa ${json.affected ?? 0} danh mục; bỏ qua ${json.blocked.length} danh mục đang có liên kết.`, "error");
        } else {
          showToast(`Đã xóa ${json.affected ?? ids.length} danh mục.`);
        }
      } else {
        const status = action === "publish" ? "published" : "draft";
        const idSet = new Set(ids);
        setItems((cur) => cur.map((x) => (idSet.has(x.id) ? { ...x, status } : x)));
        showToast(`Đã chuyển ${json.affected ?? ids.length} danh mục sang ${status === "published" ? "Đang hiển thị" : "Đang ẩn"}.`);
      }
      setSelectedIds(new Set());
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi thao tác hàng loạt.", "error");
    } finally {
      setBulkBusy(false);
    }
  };

  const handleUnlinkAllChildren = async () => {
    if (!activeParent || flatRows.length === 0) return;
    setBulkBusy(true);
    try {
      for (const row of flatRows) {
        if (row.parentId === activeParent.id) {
          const res = await fetch(`/api/admin/categories/${row.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ parentId: null }),
          });
          if (!res.ok) throw new Error("Không thể gỡ liên kết danh mục con.");
        }
      }
      const unlinkedIds = new Set(flatRows.map((r) => r.id));
      setItems((cur) => cur.map((c) => (unlinkedIds.has(c.id) ? { ...c, parentId: null } : c)));
      showToast(`Đã gỡ toàn bộ danh mục con khỏi "${activeParent.name}".`);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi gỡ liên kết.", "error");
    } finally {
      setBulkBusy(false);
    }
  };

  const depGroups = depState
    ? buildCategoryDepGroups({
        depState,
        setDepBusyId,
        onUnlinkedChild: (childId, name) => {
          setItems((cur) => cur.map((c) => (c.id === childId ? { ...c, parentId: null } : c)));
          setDepState((s) => (s ? { ...s, children: s.children.filter((x) => x.id !== childId) } : null));
          showToast(`Đã gỡ "${name}" khỏi nhóm cha.`);
        },
        onUnlinkedProduct: (productId, name, categoryId) => {
          setProductCounts((cur) => ({ ...cur, [categoryId]: Math.max(0, (cur[categoryId] ?? 1) - 1) }));
          setDepState((s) => (s ? { ...s, products: s.products.filter((x) => x.id !== productId) } : null));
          showToast(`Đã gỡ sản phẩm "${name}" khỏi danh mục.`);
        },
        onError: (msg) => showToast(msg, "error"),
      })
    : [];

  const columns = buildCategoryColumns({
    busyId,
    activeParentId: activeParent?.id ?? null,
    onPatch: (cat, patch, msg) => void patchCategory(cat, patch, msg),
    onUnlinkParent: (cat) => void patchCategory(cat, { parentId: null }, `Đã gỡ "${cat.name}" khỏi nhóm cha.`),
    onDelete: (cat) => setDeleteTarget(cat),
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Danh mục phần mềm"
        description={`Quản lý cấu trúc menu đa cấp hiển thị trên website (${items.length} danh mục).`}
        actions={
          <Link href="/admin/categories/new" className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]">
            <Plus className="h-4 w-4" />
            <span>Thêm danh mục</span>
          </Link>
        }
      />

      {activeParent && (
        <AdminLinkageBanner
          message={`Đang xem ${flatRows.length} danh mục con liên kết với “${activeParent.name}”`}
          count={flatRows.length}
          unlinkLabel="Gỡ tất cả khỏi nhóm cha"
          busy={bulkBusy}
          backHref="/admin/categories"
          backLabel="Tất cả danh mục"
          onUnlinkAll={() => void handleUnlinkAllChildren()}
          onClearFilter={() => { setParentFilter("all"); router.replace("/admin/categories"); }}
        />
      )}

      <AdminDataTable
        data={flatRows}
        columns={columns}
        pageSize={25}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo tên hoặc đường dẫn..."
        getRowId={(c) => c.id}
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
              { label: "Xóa đã chọn", danger: true, onClick: () => setBulkDeleteOpen(true) },
            ]}
          />
        }
        toolbarExtra={
          <>
            <select aria-label="Lọc theo nhóm cha" value={parentFilter} onChange={(e) => setParentFilter(e.target.value)} className="h-9 max-w-[200px] appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy">
              <option value="all">Tất cả cấp danh mục</option>
              <option value="root">Chỉ danh mục gốc</option>
              {[...items].sort((a, b) => a.name.localeCompare(b.name, "vi")).map((r) => (
                <option key={r.id} value={r.id}>Nhóm: {r.name}</option>
              ))}
            </select>
            <select aria-label="Lọc theo trạng thái hiển thị" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")} className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy">
              <option value="all">Tất cả trạng thái</option>
              <option value="published">Đang hiển thị</option>
              <option value="draft">Đang ẩn</option>
            </select>
          </>
        }
        renderMobileCard={(c) => (
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-brand-navy">{c.depth > 0 ? "└ " : ""}{c.name}</p>
                <p className="truncate text-[12px] text-ink-muted">/san-pham/{c.slug}</p>
              </div>
              <AdminStatusToggle status={c.status} disabled={busyId === c.id} onToggle={(next) => void patchCategory(c, { status: next }, `Đã chuyển "${c.name}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`)} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <AdminOrderInput value={c.sortOrder} disabled={busyId === c.id} onCommit={(nextOrder) => void patchCategory(c, { sortOrder: nextOrder }, `Đã cập nhật thứ tự "${c.name}".`)} />
              <div className="flex items-center gap-1.5">
                {activeParent && c.parentId === activeParent.id && (
                  <button type="button" onClick={() => void patchCategory(c, { parentId: null }, `Đã gỡ "${c.name}" khỏi nhóm cha.`)} className="inline-flex h-8 items-center gap-1 border border-amber-400 bg-amber-50 px-2 text-[12px] font-semibold text-amber-800">
                    <Unlink className="h-3.5 w-3.5" /><span>Gỡ cha</span>
                  </button>
                )}
                <Link href={`/admin/categories/${c.id}`} className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-navy">
                  <Pencil className="h-3.5 w-3.5" /><span>Sửa</span>
                </Link>
                <button type="button" onClick={() => setDeleteTarget(c)} className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-red-600">
                  <Trash2 className="h-3.5 w-3.5" /><span>Xóa</span>
                </button>
              </div>
            </div>
          </div>
        )}
      />

      <AdminConfirmDialog open={Boolean(deleteTarget)} title="Xóa danh mục?" description={`Bạn chắc chắn muốn xóa danh mục "${deleteTarget?.name ?? ""}"? Hệ thống sẽ kiểm tra liên kết trước khi xóa.`} busy={deleting} onCancel={() => setDeleteTarget(null)} onConfirm={() => { if (deleteTarget) void executeDelete(deleteTarget); }} />
      <AdminConfirmDialog open={bulkDeleteOpen} title={`Xóa ${selectedIds.size} danh mục đã chọn?`} description="Các danh mục không còn mục con hoặc sản phẩm liên kết sẽ bị xóa vĩnh viễn." busy={bulkBusy} onCancel={() => setBulkDeleteOpen(false)} onConfirm={() => void handleBulkAction("delete")} />
      <AdminDependencyModal open={Boolean(depState)} title="Không thể xóa danh mục" entityName={depState?.target.name ?? ""} groups={depGroups} busyId={depBusyId} deleting={deleting} onClose={() => setDepState(null)} onConfirmDelete={() => { if (depState) void executeDelete(depState.target); }} />
    </div>
  );
}
