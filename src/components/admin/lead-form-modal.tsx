"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Lead } from "@/features/leads/schema";
import { LEAD_STATUS_OPTIONS } from "@/lib/admin-labels";
import { AdminModal } from "./admin-modal";

interface LeadFormModalProps {
  open: boolean;
  editingLead: Lead | null;
  onClose: () => void;
  onSaved: (lead: Lead, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

const FORM_ID = "admin-lead-form";

export function LeadFormModal({
  open,
  editingLead,
  onClose,
  onSaved,
  onError,
}: LeadFormModalProps) {
  const isEdit = Boolean(editingLead);
  const [leadType, setLeadType] = useState<Lead["leadType"]>("contact");
  const [status, setStatus] = useState<Lead["status"]>("new");
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingLead) {
      setLeadType(editingLead.leadType);
      setStatus(editingLead.status);
      setFullName(editingLead.fullName);
      setCompany(editingLead.company);
      setEmail(editingLead.email);
      setPhone(editingLead.phone);
      setAddress(editingLead.address);
      setSubject(editingLead.subject);
      setMessage(editingLead.message);
    } else {
      setLeadType("contact");
      setStatus("new");
      setFullName("");
      setCompany("");
      setEmail("");
      setPhone("");
      setAddress("");
      setSubject("");
      setMessage("");
    }
  }, [open, editingLead]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const url = editingLead ? `/api/admin/leads/${editingLead.id}` : "/api/admin/leads";
      const method = editingLead ? "PATCH" : "POST";
      const payload = editingLead
        ? { leadType, status, fullName, company, email, phone, address, subject, message }
        : {
            leadType,
            fullName,
            company,
            email,
            phone,
            address,
            subject,
            message,
            sourcePage: "admin:manual",
          };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Lead; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu yêu cầu khách hàng.");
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
      title={isEdit ? "Chi tiết & Cập nhật yêu cầu" : "Thêm yêu cầu khách hàng mới"}
      maxWidthClass="max-w-2xl"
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
            Đóng
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={busy}
            className="btn-cic min-h-[40px] px-5 py-2 disabled:opacity-50"
          >
            {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Tạo yêu cầu"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Loại yêu cầu
          </label>
          <select
            value={leadType}
            onChange={(e) => setLeadType(e.target.value as Lead["leadType"])}
            className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          >
            <option value="contact">Liên hệ</option>
            <option value="trial">Dùng thử</option>
            <option value="pricing">Báo giá</option>
          </select>
        </div>

        {isEdit && (
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Trạng thái xử lý
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Lead["status"])}
              className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
            >
              {LEAD_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Họ và tên *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Số điện thoại
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Công ty / Đơn vị
          </label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Địa chỉ
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Phần mềm / Tiêu đề quan tâm
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Nội dung yêu cầu
          </label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full border border-line-input bg-white p-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        {editingLead?.sourcePage && (
          <p className="text-[12px] text-ink-muted sm:col-span-2">
            Gửi từ trang: {editingLead.sourcePage}
          </p>
        )}
      </form>
    </AdminModal>
  );
}
