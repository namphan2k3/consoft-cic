"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import type { RedirectRule } from "@/features/redirects/schema";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminDataTable } from "./admin-data-table";
import { AdminPageHeader } from "./admin-page-header";
import { useAdminToast } from "./admin-toast";
import { RedirectFormModal } from "./redirect-form-modal";

export function RedirectsManager({
  initialRedirects,
}: {
  initialRedirects: RedirectRule[];
}) {
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<RedirectRule[]>(initialRedirects);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RedirectRule | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RedirectRule | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((r) =>
        activeFilter === "all" ? true : activeFilter === "active" ? r.isActive : !r.isActive,
      )
      .filter((r) =>
        !q ? true : r.sourcePath.includes(q) || r.destinationPath.toLowerCase().includes(q),
      );
  }, [items, search, activeFilter]);

  const toggleActive = async (rule: RedirectRule) => {
    const prev = items;
    const nextActive = !rule.isActive;
    setBusyId(rule.id);
    setItems((cur) => cur.map((x) => (x.id === rule.id ? { ...x, isActive: nextActive } : x)));
    try {
      const res = await fetch(`/api/admin/redirects/${rule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const json = (await res.json()) as { ok?: boolean; item?: RedirectRule; error?: string };
      if (!res.ok || !json.ok || !json.item) throw new Error(json.error ?? "Không thể cập nhật.");
      setItems((cur) => cur.map((x) => (x.id === rule.id ? json.item! : x)));
      showToast(`Đã ${nextActive ? "bật" : "tắt"} chuyển hướng "${rule.sourcePath}".`);
    } catch (err) {
      setItems(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/redirects/${deleteTarget.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa quy tắc.");
      setItems((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      showToast(`Đã xóa chuyển hướng "${deleteTarget.sourcePath}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa quy tắc.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const columns: ColumnDef<RedirectRule, unknown>[] = [
    {
      accessorKey: "sourcePath",
      header: "Đường dẫn cũ",
      size: 36,
      cell: ({ row }) => (
        <span className="break-all font-semibold text-brand-navy">
          {row.original.sourcePath}
        </span>
      ),
    },
    {
      accessorKey: "destinationPath",
      header: "Chuyển tới",
      size: 32,
      cell: ({ row }) => (
        <span className="break-all text-[12.5px] text-ink-body">
          {row.original.destinationPath}
        </span>
      ),
    },
    {
      accessorKey: "statusCode",
      header: "Loại",
      size: 10,
      cell: ({ row }) => (
        <span className="border border-line bg-surface-soft px-2 py-0.5 text-[11.5px] font-semibold text-ink-body">
          {row.original.statusCode}
        </span>
      ),
    },
    {
      accessorKey: "isActive",
      header: "Trạng thái",
      size: 12,
      cell: ({ row }) => {
        const r = row.original;
        return (
          <button
            type="button"
            disabled={busyId === r.id}
            onClick={() => void toggleActive(r)}
            className={`border px-2.5 py-1 text-[12px] font-semibold transition-colors disabled:opacity-50 ${
              r.isActive
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-slate-100 text-slate-600"
            }`}
          >
            {r.isActive ? "Đang bật" : "Đang tắt"}
          </button>
        );
      },
    },
    {
      id: "actions",
      header: "Thao tác",
      enableSorting: false,
      size: 10,
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div className="flex items-center gap-1">
            <a
              href={r.sourcePath}
              target="_blank"
              rel="noopener noreferrer"
              title="Thử đường dẫn"
              aria-label={`Thử ${r.sourcePath}`}
              className="flex h-8 w-8 items-center justify-center border border-line text-ink-body hover:border-brand-primary hover:text-brand-primary"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              title="Sửa quy tắc"
              aria-label={`Sửa ${r.sourcePath}`}
              onClick={() => {
                setEditing(r);
                setModalOpen(true);
              }}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Xóa quy tắc"
              aria-label={`Xóa ${r.sourcePath}`}
              onClick={() => setDeleteTarget(r)}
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
        title="SEO & Chuyển hướng link"
        description={`Quản lý các đường dẫn cũ tự động chuyển sang địa chỉ mới để giữ thứ hạng Google (${items.length} quy tắc).`}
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
            <span>Thêm chuyển hướng</span>
          </button>
        }
      />

      <AdminDataTable
        data={filtered}
        columns={columns}
        pageSize={25}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo đường dẫn cũ hoặc mới..."
        toolbarExtra={
          <select
            aria-label="Lọc trạng thái"
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value as "all" | "active" | "inactive")}
            className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang bật</option>
            <option value="inactive">Đang tắt</option>
          </select>
        }
        renderMobileCard={(r) => (
          <div className="space-y-2">
            <p className="break-all text-[13px] font-bold text-brand-navy">{r.sourcePath}</p>
            <p className="break-all text-[12px] text-ink-muted">→ {r.destinationPath}</p>
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => void toggleActive(r)}
                className={`border px-2.5 py-1 text-[11.5px] font-semibold ${
                  r.isActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-100 text-slate-600"
                }`}
              >
                {r.isActive ? "Đang bật" : "Đang tắt"}
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(r);
                    setModalOpen(true);
                  }}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-navy"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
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

      <RedirectFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        onSaved={(saved, isEdit) => {
          setItems((cur) => (isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...cur]));
          showToast(isEdit ? "Đã cập nhật chuyển hướng." : "Đã thêm chuyển hướng mới.");
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa quy tắc chuyển hướng?"
        description={`Bạn chắc chắn muốn xóa quy tắc từ "${deleteTarget?.sourcePath ?? ""}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
