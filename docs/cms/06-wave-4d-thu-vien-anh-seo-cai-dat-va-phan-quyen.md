# CMS 06 – Wave 4D: Thư Viện Ảnh, SEO/Chuyển Hướng, Cài Đặt Chung, Tài Khoản & Lịch Sử Thao Tác

## 1. Phạm Vi Hoàn Thành
- **Thư viện ảnh dual-mode (`src/features/media/`, `POST /api/upload`, `/api/admin/media/**`, `/admin/media`):**
  - Kiểm tra chặt chẽ tệp tải lên: giới hạn `<= 5 MB`, whitelist `.jpg/.jpeg/.png/.webp/.gif/.pdf`, **cấm `.svg` và tệp thực thi**, đối chiếu **magic bytes** thật, sinh tên tệp không dấu + timestamp, tính `sha256`.
  - Hỗ trợ 2 chế độ lưu trữ: **Supabase Storage** (`consoft-media` khi có `DATA_SOURCE_MEDIA=db` + `SUPABASE_SERVICE_ROLE_KEY`) hoặc **local fallback** an toàn tại `public/uploads/cms/<folder>/<file>` (đã thêm vào `.gitignore`, không ghi vào thư mục di sản `D:\Workspace\consoft`).
  - Route `src/app/uploads/[...path]/route.ts` ưu tiên phục vụ tệp trong `public/uploads/...` trước khi chuyển tiếp Storage/di sản để ảnh upload mới hiển thị tức thì `HTTP 200`.
  - Bổ sung **`AdminMediaLibraryModal`** và nút **`Chọn thư viện`** trực tiếp trong `AdminImageField`, giúp chèn ảnh từ thư viện hoặc tải ảnh mới ngay trong mọi form sản phẩm/bài viết/banner/đối tác.
- **SEO & Chuyển hướng link (`src/features/redirects/`, `/api/admin/redirects/**`, `/admin/seo`):**
  - Đủ CRUD + **Atomic Partial PATCH**, chống trùng đường dẫn, chống vòng lặp tự chuyển tới chính nó, kiểm tra URL đích an toàn.
  - Cập nhật `src/app/[...legacy]/page.tsx` (`dynamic = "force-dynamic"`) để mọi quy tắc chuyển hướng mới (`.html` hoặc đường dẫn thường, mã `301/308/302/307`) hoạt động sống ngay lập tức.
- **Cài đặt chung (`src/features/settings/`, `/api/admin/settings`, `/admin/settings` — chỉ `super_admin`):**
  - Trang cấu hình song ngữ Việt – Anh đầy đủ: Tên website, SEO mặc định, Hotline chính/phụ, Email, mạng xã hội (chặn `javascript:`), Trụ sở Hà Nội và Chi nhánh TP.HCM. Tự động làm mới cache `/`, `/en`, `/lien-he`, `/en/contact`.
- **Tài khoản quản trị (`src/features/admin-users/`, `/api/admin/users/**`, `/admin/users` — chỉ `super_admin`):**
  - CRUD + đổi mật khẩu băm `scrypt`, nhãn vai trò tiếng Việt (`Quản trị viên`, `Biên tập viên`, `Kinh doanh`).
  - Chốt an toàn Zero-Trust: cấm tự khóa, tự hạ quyền, tự xóa chính mình và cấm khóa/hạ quyền/xóa `super_admin` đang hoạt động cuối cùng.
- **Lịch sử thao tác (`src/features/audit-logs/`, `/api/admin/logs`, `/admin/logs` — chỉ `super_admin`):**
  - Hiển thị 100% nhãn tiếng Việt (`AUDIT_ACTION_LABELS`, `AUDIT_ENTITY_LABELS`), lọc theo hành động/phân hệ/từ khóa và hỗ trợ **Xuất Excel (CSV)**.
- **Hoàn thiện điều hướng:** kích hoạt đủ **14/14** màn hình trên sidebar (không còn mục `Chức năng sắp ra mắt`) và **6/6** thẻ KPI bấm được trên `/admin`.
- **Kiểm thử tự động:** `tests/unit/phase4d-system-and-media.test.ts` kiểm thử magic-bytes upload, chặn SVG/fake PNG/vượt size, redirects chống vòng lặp & Atomic PATCH, settings URL validation, RBAC self/last admin guards và nhãn tiếng Việt.

## 2. Siết Chặt Phân Quyền & Hướng Dẫn Vai Trò (Cập Nhật 24/12/2026)
- **Đối chiếu phiên trực tiếp với cơ sở dữ liệu (`src/lib/admin-auth.ts`):**
  - `resolveLiveAdminSession()` kiểm tra lại bản ghi `admin_users` (`isActive`, `role`, `email`, `fullName`) trên mỗi request API và Server Component.
  - Khi Quản trị viên đổi quyền, khóa hoặc xóa một tài khoản đang đăng nhập, thay đổi có hiệu lực **ngay lập tức** (API trả `401` kèm xóa cookie chết khi bị khóa/xóa; trang tự chuyển về `/admin/login`; đổi vai trò cập nhật ngay quyền thực thi và menu).
- **Chặn phía server cho toàn bộ 21 trang giới hạn quyền:**
  - Bổ sung `requireServerAdminRole()` và component dùng chung `src/components/admin/admin-access-denied.tsx` (hiển thị thông báo tiếng Việt thân thiện + nút về `/admin`).
  - Bảo vệ toàn bộ **18 trang `editor`** (`categories/**`, `products/**` gồm `features`, `articles/**`, `pages/**`, `banners`, `partners`, `supports`, `media`, `seo`) và **3 trang `super_admin`** (`settings`, `users`, `logs`) **trước** khi truy vấn dữ liệu.
  - Kiểm thử tự động trong `tests/unit/governance.test.ts` bắt buộc mọi trang trong `src/app/admin/(workspace)/**/page.tsx` (trừ `/admin` và `/admin/leads`) đều gọi `requireServerAdminRole(`.
- **Hướng dẫn phân quyền tiếng Việt cho người quản trị:**
  - Khai báo nguồn dữ liệu duy nhất `ADMIN_ROLE_GUIDE` và `ADMIN_ROLE_MATRIX_ROWS` (15 dòng chức năng) tại `src/lib/admin-labels.ts`.
  - Bổ sung `src/components/admin/role-permissions-guide.tsx` trên `/admin/users` (nút bật/tắt **Hướng dẫn phân quyền**, 3 thẻ tóm tắt vai trò + bảng chi tiết 15 dòng đóng/mở gọn) và `RoleSelectionPreview` ngay trong `UserFormModal` khi chọn vai trò.
- **Kiểm thử tự động bổ sung:** `tests/unit/phase4i-rbac-hardening.test.ts` kiểm thử hạ quyền tức thì, khóa/xóa tài khoản tức thì (`401` + `Max-Age=0`), đủ 3 vai trò và không sót từ kỹ thuật trên dữ liệu hướng dẫn.
