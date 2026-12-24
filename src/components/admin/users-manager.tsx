"use client";

import { useState } from "react";
import { Info, Pencil, Plus, Shield, Trash2 } from "lucide-react";
import type { PublicAdminUser } from "@/features/admin-users/schema";
import { ROLE_LABELS, formatAdminDate } from "@/lib/admin-labels";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminPageHeader } from "./admin-page-header";
import { RolePermissionsGuide } from "./role-permissions-guide";
import { useAdminToast } from "./admin-toast";
import { UserFormModal } from "./user-form-modal";

export function UsersManager({
  initialUsers,
  currentUserId,
}: {
  initialUsers: PublicAdminUser[];
  currentUserId: string;
}) {
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<PublicAdminUser[]>(initialUsers);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PublicAdminUser | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PublicAdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showRoleGuide, setShowRoleGuide] = useState(true);

  const toggleActive = async (user: PublicAdminUser) => {
    const nextActive = !user.isActive;
    setBusyId(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const json = (await res.json()) as { ok?: boolean; item?: PublicAdminUser; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        showToast(json.error ?? "Không thể cập nhật trạng thái.", "error");
        return;
      }
      setItems((cur) => cur.map((x) => (x.id === user.id ? json.item! : x)));
      showToast(`Đã ${nextActive ? "mở khóa" : "khóa"} tài khoản "${user.fullName}".`);
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        showToast(json.error ?? "Không thể xóa tài khoản.", "error");
        return;
      }
      setItems((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      showToast(`Đã xóa tài khoản "${deleteTarget.email}".`);
      setDeleteTarget(null);
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Tài khoản quản trị"
        description={`Quản lý nhân viên đăng nhập và phân quyền theo 3 vai trò (${items.length} tài khoản).`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRoleGuide((cur) => !cur)}
              aria-expanded={showRoleGuide}
              className={`inline-flex min-h-[40px] items-center gap-1.5 border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                showRoleGuide
                  ? "border-brand-primary bg-brand-primary-light text-brand-primary"
                  : "border-line-input bg-white text-brand-navy hover:border-brand-primary hover:text-brand-primary"
              }`}
            >
              <Info className="h-4 w-4" />
              <span>Hướng dẫn phân quyền</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm tài khoản</span>
            </button>
          </div>
        }
      />

      {showRoleGuide && <RolePermissionsGuide />}

      <div className="divide-y divide-line border border-line bg-white">
        {items.map((u) => {
          const isSelf = u.id === currentUserId;
          return (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-brand-navy">{u.fullName}</span>
                  {u.username && (
                    <span className="border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      @{u.username}
                    </span>
                  )}
                  {isSelf && (
                    <span className="border border-brand-primary-border bg-brand-primary-light px-2 py-0.5 text-[11px] font-semibold text-brand-primary">
                      Tài khoản của bạn
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 border border-line bg-surface-soft px-2 py-0.5 text-[11px] font-semibold text-ink-body">
                    <Shield className="h-3 w-3 text-brand-primary" />
                    <span>{ROLE_LABELS[u.role]}</span>
                  </span>
                </div>
                <p className="mt-0.5 text-[12.5px] text-ink-muted">
                  {u.email}
                  {u.lastLoginAt
                    ? ` · Đăng nhập gần nhất: ${formatAdminDate(u.lastLoginAt, true)}`
                    : " · Chưa đăng nhập"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isSelf || busyId === u.id}
                  onClick={() => void toggleActive(u)}
                  className={`border px-2.5 py-1 text-[12px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                    u.isActive
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-100 text-slate-600"
                  }`}
                >
                  {u.isActive ? "Đang hoạt động" : "Đã khóa"}
                </button>
                <button
                  type="button"
                  title="Sửa tài khoản"
                  aria-label={`Sửa ${u.email}`}
                  onClick={() => {
                    setEditing(u);
                    setModalOpen(true);
                  }}
                  className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={isSelf}
                  title={isSelf ? "Không thể tự xóa chính mình" : "Xóa tài khoản"}
                  aria-label={`Xóa ${u.email}`}
                  onClick={() => setDeleteTarget(u)}
                  className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <UserFormModal
        open={modalOpen}
        editing={editing}
        currentUserId={currentUserId}
        onClose={() => setModalOpen(false)}
        onSaved={(saved, isEdit) => {
          setItems((cur) => (isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...cur]));
          showToast(isEdit ? "Đã cập nhật tài khoản." : "Đã tạo tài khoản mới.");
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa tài khoản quản trị?"
        description={`Bạn chắc chắn muốn xóa tài khoản "${deleteTarget?.email ?? ""}"? Người này sẽ không thể đăng nhập được nữa.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
