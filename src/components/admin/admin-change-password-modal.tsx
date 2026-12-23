"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AdminModal } from "./admin-modal";
import { useAdminToast } from "./admin-toast";

interface AdminChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
}

const FORM_ID = "admin-change-password-form";

export function AdminChangePasswordModal({
  open,
  onClose,
}: AdminChangePasswordModalProps) {
  const { showToast } = useAdminToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setBusy(false);
  }, [open]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError("Mật khẩu mới tối thiểu 8 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu nhập lại không khớp.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("Mật khẩu mới phải khác mật khẩu hiện tại.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/admin/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Không thể đổi mật khẩu.");
        setBusy(false);
        return;
      }
      showToast("Đã đổi mật khẩu thành công.");
      setBusy(false);
      onClose();
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
      setBusy(false);
    }
  };

  return (
    <AdminModal
      open={open}
      title="Đổi mật khẩu"
      subtitle="Cập nhật mật khẩu đăng nhập cho tài khoản hiện tại của bạn."
      maxWidthClass="max-w-md"
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="h-10 border border-line-input bg-white px-4 text-[13.5px] font-semibold text-brand-navy hover:bg-surface-soft disabled:opacity-50"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={busy}
            className="btn-cic min-h-[40px] px-5 py-2 text-[13.5px] disabled:opacity-50"
          >
            {busy ? "Đang lưu..." : "Cập nhật mật khẩu"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {error && (
          <p
            role="alert"
            className="border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] font-semibold text-red-700"
          >
            {error}
          </p>
        )}
        <div>
          <label
            htmlFor="chg-current-password"
            className="mb-1 block text-[12.5px] font-bold text-brand-navy"
          >
            Mật khẩu hiện tại *
          </label>
          <input
            id="chg-current-password"
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              if (error) setError("");
            }}
            className="h-10 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="chg-new-password"
            className="mb-1 block text-[12.5px] font-bold text-brand-navy"
          >
            Mật khẩu mới *
          </label>
          <input
            id="chg-new-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (error) setError("");
            }}
            placeholder="Tối thiểu 8 ký tự"
            className="h-10 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="chg-confirm-password"
            className="mb-1 block text-[12.5px] font-bold text-brand-navy"
          >
            Nhập lại mật khẩu mới *
          </label>
          <input
            id="chg-confirm-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (error) setError("");
            }}
            className="h-10 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>
      </form>
    </AdminModal>
  );
}
