"use client";

import { useMemo, useState } from "react";
import { Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import type { SupportContact } from "@/features/supports/schema";
import { AdminBulkActionBar } from "./admin-bulk-action-bar";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminOrderInput } from "./admin-order-input";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { SupportFormModal } from "./support-form-modal";

export function SupportsManager({ initialSupports }: { initialSupports: SupportContact[] }) {
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<SupportContact[]>(initialSupports);
  const [regionFilter, setRegionFilter] = useState<"all" | "north" | "south">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SupportContact | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SupportContact | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(
    () =>
      items
        .filter((s) => (regionFilter === "all" ? true : s.region === regionFilter))
        .filter((s) => (statusFilter === "all" ? true : s.status === statusFilter))
        .sort((a, b) => {
          if (a.region !== b.region) return a.region.localeCompare(b.region);
          return (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
        }),
    [items, regionFilter, statusFilter],
  );

  const allChecked = filtered.length > 0 && filtered.every((s) => selectedIds.has(s.id));
  const toggleAll = () => {
    setSelectedIds(allChecked ? new Set() : new Set(filtered.map((s) => s.id)));
  };
  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const patchSupport = async (
    item: SupportContact,
    patch: Partial<Pick<SupportContact, "status" | "sortOrder">>,
    msg: string,
  ) => {
    const prev = items;
    setBusyId(item.id);
    setItems((cur) => cur.map((x) => (x.id === item.id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch(`/api/admin/supports/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok?: boolean; item?: SupportContact; error?: string };
      if (!res.ok || !json.ok || !json.item) throw new Error(json.error ?? "Không thể cập nhật.");
      setItems((cur) => cur.map((x) => (x.id === item.id ? json.item! : x)));
      showToast(msg);
    } catch (err) {
      setItems(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkAction = async (action: "publish" | "draft" | "delete") => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/supports/bulk", {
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
        showToast(`Đã xóa ${json.affected ?? ids.length} nhân viên hỗ trợ.`);
      } else {
        const status = action === "publish" ? "published" : "draft";
        setItems((cur) => cur.map((x) => (idSet.has(x.id) ? { ...x, status } : x)));
        showToast(`Đã chuyển ${json.affected ?? ids.length} nhân viên hỗ trợ sang ${status === "published" ? "Đang hiển thị" : "Đang ẩn"}.`);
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
      const res = await fetch(`/api/admin/supports/${deleteTarget.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa nhân viên.");
      setItems((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      setSelectedIds((prev) => { const n = new Set(prev); n.delete(deleteTarget.id); return n; });
      showToast(`Đã xóa "${deleteTarget.fullName}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa nhân viên.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Nhân viên hỗ trợ"
        description={`Danh sách chuyên viên kinh doanh hiển thị trong khung HOTLINE bên phải website (${items.length} nhân viên).`}
        actions={
          <button type="button" onClick={() => { setEditing(null); setModalOpen(true); }} className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]">
            <Plus className="h-4 w-4" />
            <span>Thêm nhân viên</span>
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-2 border border-line bg-white p-3">
        <select aria-label="Lọc theo khu vực" value={regionFilter} onChange={(e) => setRegionFilter(e.target.value as "all" | "north" | "south")} className="h-9 appearance-auto border border-line-input bg-white px-3 text-[13px] text-brand-navy">
          <option value="all">Tất cả khu vực</option>
          <option value="north">Miền Bắc</option>
          <option value="south">Miền Nam</option>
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
            <input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Chọn tất cả nhân viên hỗ trợ" className="h-4 w-4 accent-brand-primary" />
            <span>Chọn tất cả ({filtered.length})</span>
          </div>
        )}
        <div className="divide-y divide-line">
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-[13.5px] text-ink-muted">Không có nhân viên hỗ trợ nào khớp bộ lọc.</p>
          ) : (
            filtered.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <input type="checkbox" checked={selectedIds.has(s.id)} onChange={() => toggleOne(s.id)} aria-label={`Chọn nhân viên ${s.fullName}`} className="mt-1 h-4 w-4 shrink-0 accent-brand-primary" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-brand-navy">{s.fullName}</span>
                      <span className={`border px-2 py-0.5 text-[11px] font-semibold ${s.region === "north" ? "border-blue-200 bg-blue-50 text-blue-700" : "border-brand-primary-border bg-brand-primary-light text-brand-primary"}`}>
                        {s.region === "north" ? "Miền Bắc" : "Miền Nam"}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[12.5px] text-ink-muted">
                      <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-brand-primary" /><span>{s.phone}</span></span>
                      {s.email && <span className="inline-flex items-center gap-1"><Mail className="h-3.5 w-3.5" /><span>{s.email}</span></span>}
                      {s.zalo && <a href={s.zalo} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Zalo</a>}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <AdminOrderInput value={s.sortOrder} disabled={busyId === s.id} label={`Thứ tự ${s.fullName}`} onCommit={(nextOrder) => void patchSupport(s, { sortOrder: nextOrder }, `Đã cập nhật thứ tự thành ${nextOrder}.`)} />
                  <AdminStatusToggle status={s.status} disabled={busyId === s.id} label={`Hiển thị ${s.fullName}`} onToggle={(next) => void patchSupport(s, { status: next }, `Đã chuyển "${s.fullName}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`)} />
                  <button type="button" title="Sửa nhân viên" aria-label={`Sửa ${s.fullName}`} onClick={() => { setEditing(s); setModalOpen(true); }} className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" title="Xóa nhân viên" aria-label={`Xóa ${s.fullName}`} onClick={() => setDeleteTarget(s)} className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <SupportFormModal open={modalOpen} editing={editing} onClose={() => setModalOpen(false)} onSaved={(saved, isEdit) => { setItems((cur) => (isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...cur])); showToast(isEdit ? "Đã cập nhật nhân viên hỗ trợ." : "Đã thêm nhân viên hỗ trợ mới."); }} onError={(msg) => showToast(msg, "error")} />
      <AdminConfirmDialog open={Boolean(deleteTarget)} title="Xóa nhân viên hỗ trợ?" description={`Bạn chắc chắn muốn xóa "${deleteTarget?.fullName ?? ""}" khỏi danh sách HOTLINE?`} busy={deleting} onCancel={() => setDeleteTarget(null)} onConfirm={() => void confirmDelete()} />
      <AdminConfirmDialog open={bulkDeleteOpen} title={`Xóa ${selectedIds.size} nhân viên đã chọn?`} description="Toàn bộ nhân viên đang chọn sẽ bị xóa khỏi danh sách HOTLINE." busy={bulkBusy} onCancel={() => setBulkDeleteOpen(false)} onConfirm={() => void handleBulkAction("delete")} />
    </div>
  );
}
