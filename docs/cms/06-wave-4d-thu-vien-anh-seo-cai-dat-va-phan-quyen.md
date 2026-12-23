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
