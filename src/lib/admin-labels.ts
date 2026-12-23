/**
 * Single source of truth for friendly Vietnamese CMS labels (zero tech jargon).
 */

export type ContentStatusValue = "published" | "draft";
export type AdminRoleValue = "sales" | "editor" | "super_admin";
export type LeadTypeValue = "contact" | "trial" | "pricing";
export type LeadStatusValue = "new" | "processing" | "done" | "spam";

export const ROLE_LABELS: Record<AdminRoleValue, string> = {
  sales: "Kinh doanh",
  editor: "Biên tập viên",
  super_admin: "Quản trị viên",
};

export const CONTENT_STATUS_LABELS: Record<ContentStatusValue, string> = {
  published: "Đang hiển thị",
  draft: "Đang ẩn",
};

export const LEAD_TYPE_LABELS: Record<LeadTypeValue, string> = {
  contact: "Liên hệ",
  trial: "Dùng thử",
  pricing: "Báo giá",
};

export const LEAD_STATUS_OPTIONS: Array<{ value: LeadStatusValue; label: string }> = [
  { value: "new", label: "Mới" },
  { value: "processing", label: "Đang xử lý" },
  { value: "done", label: "Hoàn thành" },
  { value: "spam", label: "Thư rác" },
];

export const LEAD_STATUS_BADGE_CLASSES: Record<LeadStatusValue, string> = {
  new: "bg-brand-primary-light text-brand-primary border-brand-primary-border",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  done: "bg-emerald-50 text-emerald-700 border-emerald-200",
  spam: "bg-slate-100 text-slate-600 border-slate-200",
};

export function formatAdminDate(raw: string | null | undefined, withTime = false): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return withTime
    ? d.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : d.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
}

export function normalizeVietnameseText(input: string): string {
  return input
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}
