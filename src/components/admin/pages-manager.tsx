"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import type { StaticPage } from "@/features/pages/schema";
import { AdminBulkActionBar } from "./admin-bulk-action-bar";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";

const PROTECTED_SLUGS = new Set(["footer", "hotline", "contact"]);

function getPagePublicInfo(slug: string): { href: string; note: string } {
  if (slug === "contact") return { href: "/lien-he", note: "Nội dung giới thiệu đầu trang Liên hệ" };
  if (slug === "footer") return { href: "/", note: "Thông tin địa chỉ Hà Nội & TP.HCM ở cuối trang" };
  if (slug === "hotline") return { href: "/", note: "Nội dung khung hotline nhanh bên phải" };
  return { href: `/trang/${slug}`, note: "Trang nội dung độc lập" };
}

export function PagesManager({ initialPages }: { initialPages: StaticPage[] }) {
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<StaticPage[]>(initialPages);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaticPage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const allChecked = items.length > 0 && items.every((p) => selectedIds.has(p.id));
  const toggleAll = () => {
    setSelectedIds(allChecked ? new Set() : new Set(items.map((p) => p.id)));
  };
  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleStatus = async (page: StaticPage, next: "published" | "draft") => {
    const prev = items;
    setBusyId(page.id);
    setItems((cur) => cur.map((x) => (x.id === page.id ? { ...x, status: next } : x)));
    try {
      const res = await fetch(`/api/admin/pages/${page.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const json = (await res.json()) as { ok?: boolean; item?: StaticPage; error?: string };
      if (!res.ok || !json.ok || !json.item) throw new Error(json.error ?? "Không thể cập nhật.");
      setItems((cur) => cur.map((x) => (x.id === page.id ? json.item! : x)));
      showToast(`Đã chuyển "${page.title}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`);
    } catch (err) {
      setItems(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật trang.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkAction = async (action: "publish" | "draft" | "delete") => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/pages/bulk", {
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
        showToast(`Đã xóa ${json.affected ?? ids.length} trang tĩnh.`);
      } else {
        const status = action === "publish" ? "published" : "draft";
        setItems((cur) => cur.map((x) => (idSet.has(x.id) ? { ...x, status } : x)));
        showToast(`Đã chuyển ${json.affected ?? ids.length} trang tĩnh sang ${status === "published" ? "Đang hiển thị" : "Đang ẩn"}.`);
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
      const res = await fetch(`/api/admin/pages/${deleteTarget.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa trang.");
      setItems((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      setSelectedIds((prev) => { const n = new Set(prev); n.delete(deleteTarget.id); return n; });
      showToast(`Đã xóa trang "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa trang.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const hasProtectedSelected = items.some(
    (p) => selectedIds.has(p.id) && PROTECTED_SLUGS.has(p.slug),
  );

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Trang tĩnh"
        description={`Quản lý các trang nội dung độc lập và khối thông tin hệ thống (${items.length} trang).`}
        actions={
          <Link href="/admin/pages/new" className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]">
            <Plus className="h-4 w-4" />
            <span>Thêm trang tĩnh</span>
          </Link>
        }
      />

      <AdminBulkActionBar
        selectedCount={selectedIds.size}
        busy={bulkBusy}
        onClear={() => setSelectedIds(new Set())}
        actions={[
          { label: "Hiển thị", onClick: () => void handleBulkAction("publish") },
          { label: "Ẩn", onClick: () => void handleBulkAction("draft") },
          ...(hasProtectedSelected
            ? []
            : [{ label: "Xóa đã chọn", danger: true, onClick: () => setBulkDeleteOpen(true) }]),
        ]}
      />

      <div className="border border-line bg-white">
        <div className="flex items-center gap-2.5 border-b border-line bg-surface-soft px-4 py-2.5 text-[12.5px] font-semibold text-ink-body">
          <input
            type="checkbox"
            checked={allChecked}
            onChange={toggleAll}
            aria-label="Chọn tất cả trang tĩnh"
            className="h-4 w-4 accent-brand-primary"
          />
          <span>Chọn tất cả ({items.length})</span>
        </div>
        <div className="divide-y divide-line">
          {items.map((page) => {
            const isProtected = PROTECTED_SLUGS.has(page.slug);
            const info = getPagePublicInfo(page.slug);
            return (
              <div key={page.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(page.id)}
                    onChange={() => toggleOne(page.id)}
                    aria-label={`Chọn trang ${page.title}`}
                    className="mt-1 h-4 w-4 shrink-0 accent-brand-primary"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/admin/pages/${page.id}`} className="font-bold text-brand-navy transition-colors hover:text-brand-primary">
                        {page.title}
                      </Link>
                      {isProtected && (
                        <span className="inline-flex items-center gap-1 border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          <Lock className="h-3 w-3" />
                          <span>Trang hệ thống</span>
                        </span>
                      )}
                      {page.enData.title && (
                        <span className="border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          EN
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-ink-muted">
                      {info.href} · {info.note}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <AdminStatusToggle status={page.status} disabled={busyId === page.id} label={`Hiển thị ${page.title}`} onToggle={(next) => void toggleStatus(page, next)} />
                  <Link href={`/admin/pages/${page.id}`} title="Sửa trang" aria-label={`Sửa ${page.title}`} className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary">
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <a href={info.href} target="_blank" rel="noopener noreferrer" title="Xem ngoài website" aria-label={`Xem ${page.title}`} className="flex h-8 w-8 items-center justify-center border border-line text-ink-body hover:border-brand-primary hover:text-brand-primary">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <button type="button" disabled={isProtected} title={isProtected ? "Trang hệ thống không thể xóa" : "Xóa trang"} aria-label={`Xóa ${page.title}`} onClick={() => setDeleteTarget(page)} className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AdminConfirmDialog open={Boolean(deleteTarget)} title="Xóa trang tĩnh?" description={`Bạn chắc chắn muốn xóa trang "${deleteTarget?.title ?? ""}"?`} busy={deleting} onCancel={() => setDeleteTarget(null)} onConfirm={() => void confirmDelete()} />
      <AdminConfirmDialog open={bulkDeleteOpen} title={`Xóa ${selectedIds.size} trang tĩnh đã chọn?`} description="Toàn bộ các trang đang chọn sẽ bị xóa vĩnh viễn." busy={bulkBusy} onCancel={() => setBulkDeleteOpen(false)} onConfirm={() => void handleBulkAction("delete")} />
    </div>
  );
}
