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

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  LOGIN: "Đăng nhập",
  LOGOUT: "Đăng xuất",
  CREATE: "Thêm mới",
  UPDATE: "Cập nhật",
  DELETE: "Xóa",
  UPLOAD: "Tải tệp lên",
};

export const AUDIT_ENTITY_LABELS: Record<string, string> = {
  categories: "Danh mục phần mềm",
  products: "Sản phẩm",
  product_features: "Tính năng sản phẩm",
  articles: "Bài viết",
  article_categories: "Chuyên mục tin tức",
  pages: "Trang tĩnh",
  banners: "Banner & Slide",
  partners: "Khách hàng & Đối tác",
  supports: "Nhân viên hỗ trợ",
  leads: "Yêu cầu khách hàng",
  media_assets: "Thư viện ảnh",
  redirects: "Chuyển hướng link",
  site_settings: "Cài đặt chung",
  admin_users: "Tài khoản quản trị",
};

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function normalizeVietnameseText(input: string): string {
  return input
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}
