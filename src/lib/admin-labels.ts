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

export interface AdminRoleGuideItem {
  label: string;
  shortDesc: string;
  allowedAreas: string[];
  restrictedAreas: string[];
}

export const ADMIN_ROLE_GUIDE: Record<AdminRoleValue, AdminRoleGuideItem> = {
  sales: {
    label: "Kinh doanh",
    shortDesc: "Phù hợp cho nhân viên tư vấn và chăm sóc khách hàng.",
    allowedAreas: [
      "Tổng quan & thống kê",
      "Yêu cầu khách hàng (xem, xử lý, xuất Excel)",
      "Tự đổi mật khẩu cá nhân",
    ],
    restrictedAreas: [
      "Danh mục, Sản phẩm, Tin tức, Trang tĩnh",
      "Banner, Đối tác, Nhân viên hỗ trợ",
      "Thư viện ảnh, Chuyển hướng link cũ (SEO)",
      "Cài đặt chung, Tài khoản quản trị & Lịch sử thao tác",
    ],
  },
  editor: {
    label: "Biên tập viên",
    shortDesc: "Phù hợp cho nhân sự phụ trách nội dung website và tiếp thị.",
    allowedAreas: [
      "Toàn bộ quyền của Kinh doanh",
      "Danh mục phần mềm, Sản phẩm & Tính năng",
      "Tin tức, Chuyên mục & Trang tĩnh",
      "Banner & Slide, Khách hàng & Đối tác, Nhân viên hỗ trợ",
      "Thư viện ảnh & Chuyển hướng link cũ (SEO)",
    ],
    restrictedAreas: [
      "Cài đặt chung & Kiểm tra gửi email",
      "Quản lý tài khoản & phân quyền",
      "Lịch sử thao tác hệ thống",
    ],
  },
  super_admin: {
    label: "Quản trị viên",
    shortDesc: "Toàn quyền quản lý nội dung, cấu hình website và tài khoản nhân sự.",
    allowedAreas: [
      "Toàn bộ quyền của Biên tập viên",
      "Cài đặt chung & Kiểm tra gửi email",
      "Thêm, sửa, khóa, xóa tài khoản quản trị",
      "Xem và xuất lịch sử thao tác hệ thống",
    ],
    restrictedAreas: [],
  },
};

export const ADMIN_ROLE_MATRIX_ROWS: Array<{
  area: string;
  sales: boolean;
  editor: boolean;
  super_admin: boolean;
}> = [
  { area: "Tổng quan & thống kê", sales: true, editor: true, super_admin: true },
  {
    area: "Yêu cầu khách hàng (xem, xử lý, xuất Excel)",
    sales: true,
    editor: true,
    super_admin: true,
  },
  { area: "Đổi mật khẩu cá nhân", sales: true, editor: true, super_admin: true },
  { area: "Danh mục phần mềm", sales: false, editor: true, super_admin: true },
  { area: "Sản phẩm & Tính năng", sales: false, editor: true, super_admin: true },
  { area: "Tin tức & Chuyên mục", sales: false, editor: true, super_admin: true },
  { area: "Trang tĩnh", sales: false, editor: true, super_admin: true },
  { area: "Banner & Slide", sales: false, editor: true, super_admin: true },
  { area: "Khách hàng & Đối tác", sales: false, editor: true, super_admin: true },
  { area: "Nhân viên hỗ trợ", sales: false, editor: true, super_admin: true },
  { area: "Thư viện ảnh & Tải tệp", sales: false, editor: true, super_admin: true },
  {
    area: "Chuyển hướng link cũ (SEO)",
    sales: false,
    editor: true,
    super_admin: true,
  },
  {
    area: "Cài đặt chung & Kiểm tra gửi email",
    sales: false,
    editor: false,
    super_admin: true,
  },
  {
    area: "Quản lý tài khoản & Phân quyền",
    sales: false,
    editor: false,
    super_admin: true,
  },
  {
    area: "Lịch sử thao tác hệ thống",
    sales: false,
    editor: false,
    super_admin: true,
  },
];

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
