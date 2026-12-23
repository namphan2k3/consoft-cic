# CMS 05 – Wave 4C: Tin Tức, Chuyên Mục, Trang Tĩnh, Banner, Đối Tác & Hỗ Trợ

## 1. Phạm Vi Hoàn Thành
- **Tầng dữ liệu 3 lớp & Atomic Partial PATCH (`src/features/{articles,pages,banners,partners,supports}/`):**
  - Mở rộng `schema.ts`, `repository.ts`, `mock.repo.ts`, `db.repo.ts`, `service.ts` với đủ CRUD (`findById`, `create`, `update`, `delete`) cho 6 bảng (`articles`, `article_categories`, `pages`, `banners`, `partners`, `supports`).
  - Bảo toàn dữ liệu giàu/song ngữ khi đổi nhanh `status` hoặc `sortOrder`; chỉ ghi `en_status` thuộc `'none' | 'legacy_import'` để khớp ràng buộc PostgreSQL.
  - Làm sạch HTML VI/EN qua `sanitizeHtml()`; kiểm tra an toàn URL ảnh (`isSafeImageUrl`) và liên kết (`isSafeLinkUrl`).
  - **Cải tiến sắp xếp & lọc tin tức (`articles/service.ts`):** thêm `parsePublishedTime()` và cập nhật `listNews()`, `getRelatedNews()`, `searchArticles()` chấp nhận mọi chuyên mục có `isNewsRoot = true` (gồm `"1"`) và sắp xếp bài mới nhất lên đầu theo `publishedAt` (fallback `legacyId DESC`).
  - **Bảo vệ dữ liệu lõi:** chặn xóa chuyên mục gốc `"1"` (`Tin tức`); chặn xóa và đổi `slug` của 3 trang hệ thống (`footer`, `hotline`, `contact`).
  - **Tự chuẩn hóa liên hệ hỗ trợ (`supports/service.ts`):** tự tạo `phoneHref` (`tel:...`) từ `phone` và chuẩn hóa số điện thoại Zalo sang `https://zalo.me/...`.
- **12 Admin API Route Handlers Zero-Trust (`src/app/api/admin/**`):**
  - `/api/admin/articles`, `/api/admin/articles/[id]`
  - `/api/admin/article-categories`, `/api/admin/article-categories/[id]`
  - `/api/admin/pages`, `/api/admin/pages/[id]`
  - `/api/admin/banners`, `/api/admin/banners/[id]`
  - `/api/admin/partners`, `/api/admin/partners/[id]`
  - `/api/admin/supports`, `/api/admin/supports/[id]`
  - 100% kiểm tra `requireAdminApiAuth(request, "editor")`, ghi `recordAuditLog()`, và làm mới cache storefront qua `revalidateStorefrontPaths()`.
- **Liên kết Storefront mới:**
  - `src/components/pages/static-page-view.tsx`, `src/app/trang/[slug]/page.tsx`, `src/app/en/pages/[slug]/page.tsx` để mọi trang tĩnh tạo mới trong CMS đều mở công khai song ngữ.
  - Cập nhật `src/components/pages/contact-view.tsx` hiển thị nội dung giới thiệu từ trang tĩnh `contact` (nếu có) phía trên form liên hệ.
- **Giao diện CMS tuân thủ ADR-010 & tiếng Việt tự nhiên:**
  - **Trang riêng 2 cột (`AdminEditorHeader`):**
    - Bài viết: `/admin/articles/new`, `/admin/articles/[id]` (song ngữ VI/EN, `RichTextEditor` 320px, SEO, ngày đăng, chuyên mục, ảnh đại diện `compact`).
    - Trang tĩnh: `/admin/pages/new`, `/admin/pages/[id]` (song ngữ VI/EN, `RichTextEditor` 300px, khối chi nhánh Hà Nội & TP.HCM cho trang `footer`/`contact`, SEO).
  - **Modal gọn (`AdminModal`):**
    - Chuyên mục tin tức (tab trong `/admin/articles`), Banner & Slide (`/admin/banners`), Khách hàng & Đối tác (`/admin/partners`), Nhân viên hỗ trợ (`/admin/supports`).
  - Kích hoạt đủ 5 mục trên sidebar (`AdminWorkspaceShell` chỉ còn 5 mục Wave 4D thu gọn trong `Chức năng sắp ra mắt (5)`) và gắn link KPI trên `/admin`.
- **Kiểm thử tự động:** `tests/unit/phase4c-content-marketing-crud.test.ts` kiểm thử CRUD, XSS, sắp xếp tin mới nhất, bảo vệ dữ liệu lõi, chuẩn hóa `phoneHref`/`zalo`, và map cột partial trên 5 `db*Repo`.
