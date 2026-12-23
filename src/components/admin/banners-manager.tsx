"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ImageIcon, Pencil, Plus, Trash2 } from "lucide-react";
import type { Banner } from "@/features/banners/schema";
import { AdminBulkActionBar } from "./admin-bulk-action-bar";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminOrderInput } from "./admin-order-input";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { BannerFormModal } from "./banner-form-modal";

export function BannersManager({ initialBanners }: { initialBanners: Banner[] }) {
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<Banner[]>(initialBanners);
  const [groupFilter, setGroupFilter] = useState<"all" | "hero_slide" | "inner_banner">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(
    () =>
      items
        .filter((b) => (groupFilter === "all" ? true : b.groupKey === groupFilter))
        .filter((b) => (statusFilter === "all" ? true : b.status === statusFilter))
        .sort((a, b) => {
          if (a.groupKey !== b.groupKey) return a.groupKey.localeCompare(b.groupKey);
          return (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
        }),
    [items, groupFilter, statusFilter],
  );

  const allChecked = filtered.length > 0 && filtered.every((b) => selectedIds.has(b.id));
  const toggleAll = () => {
    setSelectedIds(allChecked ? new Set() : new Set(filtered.map((b) => b.id)));
  };
  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const patchBanner = async (
    item: Banner,
    patch: Partial<Pick<Banner, "status" | "sortOrder">>,
    msg: string,
  ) => {
    const prev = items;
    setBusyId(item.id);
    setItems((cur) => cur.map((x) => (x.id === item.id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch(`/api/admin/banners/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Banner; error?: string };
      if (!res.ok || !json.ok || !json.item) throw new Error(json.error ?? "Không thể cập nhật.");
      setItems((cur) => cur.map((x) => (x.id === item.id ? json.item! : x)));
      showToast(msg);
    } catch (err) {
      setItems(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật banner.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkAction = async (action: "publish" | "draft" | "delete") => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/banners/bulk", {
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
        showToast(`Đã xóa ${json.affected ?? ids.length} banner.`);
      } else {
        const status = action === "publish" ? "published" : "draft";
        setItems((cur) => cur.map((x) => (idSet.has(x.id) ? { ...x, status } : x)));
        showToast(`Đã chuyển ${json.affected ?? ids.length} banner sang ${status === "published" ? "Đang hiển thị" : "Đang ẩn"}.`);
      }
      setSelectedIds(new Set());
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi thao tác hàng loạt.", "error");
    } finally {
      setBulkBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/banners/${deleteTarget.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa banner.");
      setItems((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      setSelectedIds((prev) => { const n = new Set(prev); n.delete(deleteTarget.id); return n; });
      showToast("Đã xóa banner.");
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa banner.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Banner & Slide"
        description={`Quản lý ảnh trình chiếu trang chủ và banner đầu trang con (${items.length} ảnh).`}
        actions={
          <button type="button" onClick={() => { setEditing(null); setModalOpen(true); }} className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]">
            <Plus className="h-4 w-4" />
            <span>Thêm banner</span>
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-2 border border-line bg-white p-3">
        <select aria-label="Lọc theo vị trí" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value as "all" | "hero_slide" | "inner_banner")} className="h-9 appearance-auto border border-line-input bg-white px-3 text-[13px] text-brand-navy">
          <option value="all">Tất cả vị trí</option>
          <option value="hero_slide">Slide trang chủ</option>
          <option value="inner_banner">Banner đầu trang trong</option>
        </select>
        <select aria-label="Lọc theo trạng thái" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")} className="h-9 appearance-auto border border-line-input bg-white px-3 text-[13px] text-brand-navy">
          <option value="all">Tất cả trạng thái</option>
          <option value="published">Đang hiển thị</option>
          <option value="draft">Đang ẩn</option>
        </select>
      </div>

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

      <div className="border border-line bg-white">
        {filtered.length > 0 && (
          <div className="flex items-center gap-2.5 border-b border-line bg-surface-soft px-4 py-2.5 text-[12.5px] font-semibold text-ink-body">
            <input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Chọn tất cả banner" className="h-4 w-4 accent-brand-primary" />
            <span>Chọn tất cả ({filtered.length})</span>
          </div>
        )}
        <div className="divide-y divide-line">
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-[13.5px] text-ink-muted">Không có banner nào khớp bộ lọc.</p>
          ) : (
            filtered.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <input type="checkbox" checked={selectedIds.has(b.id)} onChange={() => toggleOne(b.id)} aria-label={`Chọn banner ${b.title || b.id}`} className="h-4 w-4 shrink-0 accent-brand-primary" />
                  <div className="relative flex h-16 w-28 shrink-0 items-center justify-center overflow-hidden border border-line bg-surface-soft">
                    {b.imageUrl ? (
                      <Image src={b.imageUrl} alt={b.title || "Banner"} fill unoptimized className="object-cover" />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-ink-subtle" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate font-bold text-brand-navy">{b.title || "(Chưa đặt tiêu đề)"}</span>
                      <span className={`border px-2 py-0.5 text-[11px] font-semibold ${b.groupKey === "hero_slide" ? "border-brand-primary-border bg-brand-primary-light text-brand-primary" : "border-blue-200 bg-blue-50 text-blue-700"}`}>
                        {b.groupKey === "hero_slide" ? "Slide trang chủ" : "Banner trang trong"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[12px] text-ink-muted">{b.linkUrl ? `Liên kết: ${b.linkUrl}` : "Không gắn liên kết"}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <AdminOrderInput value={b.sortOrder} disabled={busyId === b.id} label={`Thứ tự ${b.title || b.id}`} onCommit={(nextOrder) => void patchBanner(b, { sortOrder: nextOrder }, `Đã cập nhật thứ tự thành ${nextOrder}.`)} />
                  <AdminStatusToggle status={b.status} disabled={busyId === b.id} label={`Hiển thị ${b.title || b.id}`} onToggle={(next) => void patchBanner(b, { status: next }, `Đã chuyển sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`)} />
                  <button type="button" title="Sửa banner" aria-label={`Sửa ${b.title || b.id}`} onClick={() => { setEditing(b); setModalOpen(true); }} className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" title="Xóa banner" aria-label={`Xóa ${b.title || b.id}`} onClick={() => setDeleteTarget(b)} className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <BannerFormModal open={modalOpen} editing={editing} onClose={() => setModalOpen(false)} onSaved={(saved, isEdit) => { setItems((cur) => (isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...cur])); showToast(isEdit ? "Đã cập nhật banner." : "Đã thêm banner mới."); }} onError={(msg) => showToast(msg, "error")} />
      <AdminConfirmDialog open={Boolean(deleteTarget)} title="Xóa banner?" description={`Bạn chắc chắn muốn xóa banner "${deleteTarget?.title || "(không tiêu đề)"}"?`} busy={deleting} onCancel={() => setDeleteTarget(null)} onConfirm={() => void confirmDelete()} />
      <AdminConfirmDialog open={bulkDeleteOpen} title={`Xóa ${selectedIds.size} banner đã chọn?`} description="Toàn bộ banner đang chọn sẽ bị xóa vĩnh viễn." busy={bulkBusy} onCancel={() => setBulkDeleteOpen(false)} onConfirm={() => void handleBulkAction("delete")} />
    </div>
  );
}
