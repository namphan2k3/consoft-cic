"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { SupportContact } from "@/features/supports/schema";
import { AdminModal } from "./admin-modal";

interface SupportFormModalProps {
  open: boolean;
  editing: SupportContact | null;
  onClose: () => void;
  onSaved: (item: SupportContact, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

const FORM_ID = "admin-support-form";

export function SupportFormModal({
  open,
  editing,
  onClose,
  onSaved,
  onError,
}: SupportFormModalProps) {
  const isEdit = Boolean(editing);
  const [fullName, setFullName] = useState("");
  const [region, setRegion] = useState<"north" | "south">("north");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [zalo, setZalo] = useState("");
  const [sortOrder, setSortOrder] = useState(100);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setFullName(editing.fullName);
      setRegion(editing.region);
      setPhone(editing.phone);
      setEmail(editing.email);
      setZalo(editing.zalo);
      setSortOrder(editing.sortOrder);
      setStatus(editing.status);
    } else {
      setFullName("");
      setRegion("north");
      setPhone("");
      setEmail("");
      setZalo("");
      setSortOrder(100);
      setStatus("published");
    }
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        fullName,
        region,
        phone,
        email,
        zalo,
        sortOrder: Number(sortOrder) || 0,
        status,
      };
      const url = editing ? `/api/admin/supports/${editing.id}` : "/api/admin/supports";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: SupportContact; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu nhân viên hỗ trợ.");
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
      title={isEdit ? `Sửa nhân viên: ${editing?.fullName ?? ""}` : "Thêm nhân viên hỗ trợ"}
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
            {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Thêm nhân viên"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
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
              className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Khu vực
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value as "north" | "south")}
              className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy"
            >
              <option value="north">Miền Bắc</option>
              <option value="south">Miền Nam</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Số điện thoại *
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912 345 678"
              className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Email liên hệ
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ten@cic.com.vn"
              className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Zalo (nhập số điện thoại hoặc đường dẫn zalo.me)
          </label>
          <input
            type="text"
            value={zalo}
            onChange={(e) => setZalo(e.target.value)}
            placeholder="0912345678 hoặc https://zalo.me/0912345678"
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Thứ tự hiển thị
            </label>
            <input
              type="number"
              min={0}
              max={9999}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Trạng thái
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "published" | "draft")}
              className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy"
            >
              <option value="published">Đang hiển thị</option>
              <option value="draft">Đang ẩn</option>
            </select>
          </div>
        </div>
      </form>
    </AdminModal>
  );
}
