"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { PublicAdminUser } from "@/features/admin-users/schema";
import type { AdminRoleValue } from "@/lib/admin-labels";
import { AdminModal } from "./admin-modal";
import { RoleSelectionPreview } from "./role-permissions-guide";

interface UserFormModalProps {
  open: boolean;
  editing: PublicAdminUser | null;
  currentUserId: string;
  onClose: () => void;
  onSaved: (item: PublicAdminUser, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

const FORM_ID = "admin-user-form";

export function UserFormModal({
  open,
  editing,
  currentUserId,
  onClose,
  onSaved,
  onError,
}: UserFormModalProps) {
  const isEdit = Boolean(editing);
  const isSelf = Boolean(editing && editing.id === currentUserId);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<AdminRoleValue>("editor");
  const [isActive, setIsActive] = useState(true);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPassword("");
    if (editing) {
      setUsername(editing.username ?? "");
      setEmail(editing.email);
      setFullName(editing.fullName);
      setRole(editing.role);
      setIsActive(editing.isActive);
    } else {
      setUsername("");
      setEmail("");
      setFullName("");
      setRole("editor");
      setIsActive(true);
    }
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = isEdit
        ? {
            username: username.trim(),
            fullName,
            role,
            isActive,
            ...(password.trim() ? { password: password.trim() } : {}),
          }
        : { username: username.trim(), email, fullName, role, isActive, password };
      const url = editing ? `/api/admin/users/${editing.id}` : "/api/admin/users";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: PublicAdminUser; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu tài khoản.");
        setBusy(false);
        return;
      }
      onSaved(json.item, isEdit);
      setBusy(false);
      onClose();
    } catch {
      onError("Lỗi kết nối máy chủ.");
      setBusy(false);
    }
  };

  return (
    <AdminModal
      open={open}
      title={isEdit ? `Sửa tài khoản: ${editing?.fullName ?? ""}` : "Thêm tài khoản quản trị"}
      maxWidthClass="max-w-lg"
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="h-10 border border-line-input bg-white px-4 text-[13.5px] font-semibold text-brand-navy hover:bg-surface-soft"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={busy}
            className="btn-cic min-h-[40px] px-5 py-2 text-[13.5px] disabled:opacity-50"
          >
            {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Tạo tài khoản"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Tên đăng nhập (không bắt buộc)
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="VD: nguyenvana"
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px]"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Email đăng nhập *
          </label>
          <input
            type="email"
            required
            disabled={isEdit}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ten@cic.com.vn"
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] disabled:bg-surface-soft disabled:text-ink-muted"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Họ và tên *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="VD: Nguyễn Văn A"
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Vai trò
            </label>
            <select
              value={role}
              disabled={isSelf}
              onChange={(e) => setRole(e.target.value as AdminRoleValue)}
              className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy disabled:bg-surface-soft disabled:text-ink-muted"
            >
              <option value="sales">Kinh doanh</option>
              <option value="editor">Biên tập viên</option>
              <option value="super_admin">Quản trị viên</option>
            </select>
          </div>
          <label className="mt-6 flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-brand-navy">
            <input
              type="checkbox"
              checked={isActive}
              disabled={isSelf}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-brand-primary"
            />
            <span>Đang hoạt động</span>
          </label>
        </div>

        <RoleSelectionPreview role={role} />

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            {isEdit ? "Mật khẩu mới (để trống nếu giữ nguyên)" : "Mật khẩu (tối thiểu 8 ký tự) *"}
          </label>
          <input
            type="password"
            required={!isEdit}
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px]"
          />
        </div>
      </form>
    </AdminModal>
  );
}
