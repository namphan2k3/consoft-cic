"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Lock, Pencil, Plus, Trash2 } from "lucide-react";
import type { StaticPage } from "@/features/pages/schema";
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
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaticPage | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/pages/${deleteTarget.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa trang.");
      setItems((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      showToast(`Đã xóa trang "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa trang.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Trang tĩnh"
        description={`Quản lý các trang nội dung độc lập và khối thông tin hệ thống (${items.length} trang).`}
        actions={
          <Link
            href="/admin/pages/new"
            className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm trang tĩnh</span>
          </Link>
        }
      />

      <div className="divide-y divide-line border border-line bg-white">
        {items.map((page) => {
          const isProtected = PROTECTED_SLUGS.has(page.slug);
          const info = getPagePublicInfo(page.slug);
          return (
            <div
              key={page.id}
              className="flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/pages/${page.id}`}
                    className="font-bold text-brand-navy transition-colors hover:text-brand-primary"
                  >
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
              <div className="flex flex-wrap items-center gap-2">
                <AdminStatusToggle
                  status={page.status}
                  disabled={busyId === page.id}
                  label={`Hiển thị ${page.title}`}
                  onToggle={(next) => void toggleStatus(page, next)}
                />
                <Link
                  href={`/admin/pages/${page.id}`}
                  title="Sửa trang"
                  aria-label={`Sửa ${page.title}`}
                  className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
                >
                  <Pencil className="h-4 w-4" />
                </Link>
                <a
                  href={info.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Xem ngoài website"
                  aria-label={`Xem ${page.title}`}
                  className="flex h-8 w-8 items-center justify-center border border-line text-ink-body hover:border-brand-primary hover:text-brand-primary"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  disabled={isProtected}
                  title={isProtected ? "Trang hệ thống không thể xóa" : "Xóa trang"}
                  aria-label={`Xóa ${page.title}`}
                  onClick={() => setDeleteTarget(page)}
                  className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa trang tĩnh?"
        description={`Bạn chắc chắn muốn xóa trang "${deleteTarget?.title ?? ""}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
