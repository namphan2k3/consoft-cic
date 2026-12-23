"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import type { Category } from "@/features/categories/schema";
import { normalizeVietnameseText } from "@/lib/admin-labels";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminDataTable } from "./admin-data-table";
import { AdminOrderInput } from "./admin-order-input";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { CategoryFormModal } from "./category-form-modal";

interface TreeRow extends Category {
  depth: number;
  parentName: string;
}

function buildFlatTree(items: Category[]): TreeRow[] {
  const byId = new Map(items.map((c) => [c.id, c]));
  const childrenMap = new Map<string, Category[]>();
  const roots: Category[] = [];

  for (const c of items) {
    if (c.parentId && byId.has(c.parentId)) {
      const list = childrenMap.get(c.parentId) ?? [];
      list.push(c);
      childrenMap.set(c.parentId, list);
    } else {
      roots.push(c);
    }
  }

  const sortCats = (arr: Category[]) =>
    [...arr].sort((a, b) => {
      const diff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
      return diff !== 0 ? diff : a.name.localeCompare(b.name, "vi");
    });

  const out: TreeRow[] = [];
  const visit = (node: Category, depth: number) => {
    out.push({
      ...node,
      depth,
      parentName: node.parentId ? byId.get(node.parentId)?.name ?? "" : "",
    });
    const subs = childrenMap.get(node.id);
    if (subs) {
      for (const child of sortCats(subs)) {
        visit(child, Math.min(depth + 1, 4));
      }
    }
  };

  for (const root of sortCats(roots)) {
    visit(root, 0);
  }
  return out;
}

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<Category[]>(initialCategories);
  const [search, setSearch] = useState("");
  const [parentFilter, setParentFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const rootOptions = useMemo(
    () => items.filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder),
    [items],
  );

  const flatRows = useMemo(() => {
    const tree = buildFlatTree(items);
    const q = normalizeVietnameseText(search);
    return tree.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (parentFilter === "root" && c.parentId !== null) return false;
      if (parentFilter !== "all" && parentFilter !== "root" && c.parentId !== parentFilter && c.id !== parentFilter) {
        return false;
      }
      if (!q) return true;
      return normalizeVietnameseText(`${c.name} ${c.enData.name} ${c.slug}`).includes(q);
    });
  }, [items, search, parentFilter, statusFilter]);

  const patchCategory = async (
    cat: Category,
    patch: Partial<Pick<Category, "status" | "sortOrder" | "showProductsInMenu">>,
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
      if (!res.ok || !json.ok || !json.item) {
        throw new Error(json.error ?? "Không thể cập nhật danh mục.");
      }
      setItems((cur) => cur.map((x) => (x.id === cat.id ? json.item! : x)));
      showToast(successMsg);
    } catch (err) {
      setItems(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật danh mục.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Không thể xóa danh mục.");
      }
      setItems((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      showToast(`Đã xóa danh mục "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa danh mục.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const columns: ColumnDef<TreeRow, unknown>[] = [
    {
      accessorKey: "name",
      header: "Tên danh mục",
      size: 38,
      cell: ({ row }) => {
        const c = row.original;
        return (
          <div style={{ paddingLeft: `${c.depth * 18}px` }} className="min-w-0">
            <div className="flex items-center gap-1.5">
              {c.depth > 0 && <span className="text-ink-subtle">└</span>}
              <span className="font-bold text-brand-navy">{c.name}</span>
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
      accessorKey: "showProductsInMenu",
      header: "Menu thả xuống",
      size: 16,
      cell: ({ row }) => {
        const c = row.original;
        return (
          <button
            type="button"
            disabled={busyId === c.id}
            onClick={() =>
              void patchCategory(
                c,
                { showProductsInMenu: !c.showProductsInMenu },
                `Đã ${!c.showProductsInMenu ? "bật" : "tắt"} hiện sản phẩm trên menu cho "${c.name}".`,
              )
            }
            className={`border px-2.5 py-1 text-[12px] font-semibold transition-colors disabled:opacity-50 ${
              c.showProductsInMenu
                ? "border-brand-primary-border bg-brand-primary-light text-brand-primary"
                : "border-line bg-surface-soft text-ink-muted hover:text-brand-navy"
            }`}
          >
            {c.showProductsInMenu ? "Hiện sản phẩm" : "Chỉ danh mục"}
          </button>
        );
      },
    },
    {
      accessorKey: "sortOrder",
      header: "Thứ tự",
      size: 14,
      cell: ({ row }) => {
        const c = row.original;
        return (
          <AdminOrderInput
            value={c.sortOrder}
            disabled={busyId === c.id}
            label={`Thứ tự ${c.name}`}
            onCommit={(nextOrder) =>
              void patchCategory(c, { sortOrder: nextOrder }, `Đã cập nhật thứ tự "${c.name}" thành ${nextOrder}.`)
            }
          />
        );
      },
    },
    {
      accessorKey: "status",
      header: "Hiển thị",
      size: 17,
      cell: ({ row }) => {
        const c = row.original;
        return (
          <AdminStatusToggle
            status={c.status}
            disabled={busyId === c.id}
            label={`Trạng thái hiển thị ${c.name}`}
            onToggle={(next) =>
              void patchCategory(
                c,
                { status: next },
                `Đã chuyển "${c.name}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`,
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
        const c = row.original;
        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Sửa danh mục"
              aria-label={`Sửa ${c.name}`}
              onClick={() => {
                setEditing(c);
                setModalOpen(true);
              }}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Pencil className="h-4 w-4" />
            </button>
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
              onClick={() => setDeleteTarget(c)}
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
        title="Danh mục phần mềm"
        description={`Quản lý cấu trúc menu đa cấp hiển thị trên website (${items.length} danh mục).`}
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
            <span>Thêm danh mục</span>
          </button>
        }
      />

      <AdminDataTable
        data={flatRows}
        columns={columns}
        pageSize={25}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo tên hoặc đường dẫn..."
        toolbarExtra={
          <>
            <select
              aria-label="Lọc theo nhóm cha"
              value={parentFilter}
              onChange={(e) => setParentFilter(e.target.value)}
              className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy focus:border-brand-primary focus:outline-none"
            >
              <option value="all">Tất cả cấp danh mục</option>
              <option value="root">Chỉ danh mục gốc</option>
              {rootOptions.map((r) => (
                <option key={r.id} value={r.id}>
                  Nhóm: {r.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Lọc theo trạng thái hiển thị"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")}
              className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy focus:border-brand-primary focus:outline-none"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="published">Đang hiển thị</option>
              <option value="draft">Đang ẩn</option>
            </select>
          </>
        }
        renderMobileCard={(c) => (
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div style={{ paddingLeft: `${Math.min(c.depth, 2) * 12}px` }} className="min-w-0">
                <p className="font-bold text-brand-navy">
                  {c.depth > 0 ? "└ " : ""}
                  {c.name}
                </p>
                <p className="truncate text-[12px] text-ink-muted">/san-pham/{c.slug}</p>
              </div>
              <AdminStatusToggle
                status={c.status}
                disabled={busyId === c.id}
                onToggle={(next) =>
                  void patchCategory(
                    c,
                    { status: next },
                    `Đã chuyển "${c.name}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`,
                  )
                }
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <AdminOrderInput
                value={c.sortOrder}
                disabled={busyId === c.id}
                onCommit={(nextOrder) =>
                  void patchCategory(c, { sortOrder: nextOrder }, `Đã cập nhật thứ tự "${c.name}".`)
                }
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(c);
                    setModalOpen(true);
                  }}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-navy"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(c)}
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

      <CategoryFormModal
        open={modalOpen}
        editing={editing}
        allCategories={items}
        onClose={() => setModalOpen(false)}
        onSaved={(saved, isEdit) => {
          setItems((cur) =>
            isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [...cur, saved],
          );
          showToast(isEdit ? "Đã cập nhật danh mục." : "Đã thêm danh mục mới.");
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa danh mục?"
        description={`Bạn chắc chắn muốn xóa danh mục "${deleteTarget?.name ?? ""}"? Các sản phẩm thuộc danh mục này sẽ không bị xóa.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
