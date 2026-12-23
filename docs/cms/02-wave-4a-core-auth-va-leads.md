# CMS 02 – Wave 4A: Nền Tảng Core CMS, Auth Zero-Trust, Rich Text Editor & Quản Lý Leads

## 1. Phạm Vi Hoàn Thành
- **Mở rộng `DbAdapter` (`src/lib/db-client.ts`):** bổ sung `updateOne()`, `deleteOne()`, `count()` cho cả `pg` và `supabase` adapter (chặn tuyệt đối `update`/`delete` thiếu `WHERE`).
- **Xác thực Zero-Trust & RBAC (`src/lib/admin-password.ts`, `src/lib/admin-session.ts`, `src/lib/admin-auth.ts`):**
  - Mật khẩu hash bằng Node native `crypto.scrypt` (`N=16384, r=8, p=1`, salt 16 byte ngẫu nhiên, so sánh `timingSafeEqual`).
  - Session cookie `consoft_admin_session` (`HttpOnly`, `SameSite=Lax`, `Secure` trên production) ký **HMAC-SHA256** qua `ADMIN_SESSION_SECRET` (`>= 32` ký tự, TTL 8 giờ).
  - RBAC 3 cấp: `sales < editor < super_admin`.
  - Mọi Route Handler `/api/admin/**` (trừ `/auth/login`) đều gọi `requireAdminApiAuth(request, minRole)`.
- **Module dữ liệu 3 lớp mới:**
  - `src/features/admin-users/` (`consoft_web.admin_users`) + CLI `npm run admin:create-user` (`scripts/admin-create-user.mjs`).
  - `src/features/audit-logs/` (`consoft_web.audit_logs`, `actorId` lấy từ `session.sub`).
  - `src/features/dashboard/service.ts` (KPI trực tiếp bằng `COUNT(*)`).
  - Mở rộng CRUD đầy đủ cho `src/features/leads/` (`findById`, `update`, `delete`).
- **Hệ thống UI CMS dùng chung (`src/components/admin/`):**
  - `AdminWorkspaceShell`: sidebar 4 nhóm 100% tiếng Việt, lọc menu theo RBAC, drawer mobile.
  - `AdminDataTable` (`@tanstack/react-table`): tìm kiếm, sắp xếp, phân trang, tự chuyển dạng thẻ dưới `960px` (không cuộn ngang).
  - `AdminConfirmDialog` & `AdminToastProvider` (không dùng `window.confirm/alert/prompt`).
  - `AdminSeoBox`: tự sinh slug tiếng Việt không dấu, bộ đếm ký tự, preview Google SERP.
  - `RichTextEditor` (**TipTap v2**): Heading H2/H3, Bold/Italic/Underline/Strike, Color, Align, Lists, Blockquote, Table, Link, Image URL, YouTube embed, Undo/Redo, **chế độ sửa mã HTML trực tiếp** + hộp thoại inline (không dùng `window.prompt`).
- **Màn hình Wave 4A:**
  - `/admin/login`
  - `/admin` (KPI tổng quan + 8 leads mới nhất)
  - `/admin/leads` (Tạo mới, tìm kiếm/lọc loại + trạng thái, đổi nhanh trạng thái bằng **Atomic Partial PATCH** có rollback, **chọn nhiều dòng thao tác hàng loạt** — Đang xử lý / Hoàn thành / Thư rác / Xóa đã chọn qua `POST /api/admin/leads/bulk`, xem/sửa chi tiết, xóa có xác nhận, xuất CSV chống formula injection).
  - **Badge `"Yêu cầu mới"` thời gian thực:** `src/app/admin/(workspace)/layout.tsx` truy vấn `countNewLeads()` truyền xuống `AdminWorkspaceShell`, hiển thị số lượng `status = 'new'` ở cả thanh menu trái (`Yêu cầu khách hàng`) và thanh tiêu đề trên mọi màn hình `/admin/**`. Tự đồng bộ lại qua `router.refresh()` sau mọi thao tác đổi trạng thái/thêm/xóa trên `/admin/leads`.
  - **Tự đánh dấu đang xử lý khi mở xem chi tiết:** bấm nút **Xem & Sửa** trên yêu cầu có trạng thái `Mới` tự động chuyển sang `Đang xử lý` (gọi Atomic Partial PATCH và trừ ngay badge ở cả Sidebar & Header), vẫn có thể đổi lại `Mới` bên trong hộp thoại nếu chưa kịp liên hệ.

## 2. API Routes
| Method & Path | Quyền tối thiểu | Chức năng |
| :--- | :--- | :--- |
| `POST /api/admin/auth/login` | Public (rate-limit 10/10m) | Xác thực email/password, ký HMAC cookie, ghi `LOGIN` audit |
| `POST /api/admin/auth/logout` | Cookie | Ghi `LOGOUT` audit và xóa cookie |
| `GET /api/admin/auth/me` | `sales` | Trả thông tin phiên hiện tại |
| `GET /api/admin/dashboard` | `sales` | KPI trực tiếp trên `consoft_web` |
| `GET, POST /api/admin/leads` | `sales` | Danh sách & tạo mới lead thủ công |
| `GET, PATCH, DELETE /api/admin/leads/[id]` | `sales` | Xem chi tiết, cập nhật nguyên tử & xóa lead + ghi audit |
| `POST /api/admin/leads/bulk` | `sales` | Đổi trạng thái (`processing`/`done`/`spam`/`new`) hoặc xóa hàng loạt tối đa 100 leads + ghi audit |
