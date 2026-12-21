# Kế Hoạch Triển Khai Phase 2: ETL Mock JSON & Storefront Động Song Ngữ (`DATA_SOURCE=mock`)

**Ngày lập:** 2026-12-21  
**Tiền điều kiện:** Phase 0 & Phase 1 hoàn tất (`npm run ci:gate` và `npm run build` xanh).  
**Nguồn dữ liệu chỉ đọc:** `D:\Workspace\consoft\db\consoft_db.sql` & `D:\Workspace\consoft\httpdocs\uploads\`.

## Các Task Chi Tiết

### Task 2.1 – ETL Trích Xuất Dữ Liệu Sạch VN/EN Sang `src/mocks/data/*.json`
1. Viết `scripts/etl-legacy-to-mock.py` (không sửa kho di sản):
   - Parse `INSERT` từ `D:\Workspace\consoft\db\consoft_db.sql` cho 15 bảng giữ lại.
   - Giải mã PHP `serialize()` ở `configs.key='general'` (bỏ `email_acount`).
   - Gỡ bỏ `<script>` PureChat ở `static_pages.id=45` và toàn bộ thẻ `<script>` / `on*=` handler trong HTML CKEditor.
   - Tách `vn_*` (gốc) và `en_*` (`enData`) cho `categories`, `products`, `product_tabs` (`factories`), `articles`, `pages`, `banners`, `partners`, `menu_items`.
   - Chuẩn hóa `contacts` (lọc spam rõ ràng, xử lý CESU-8 dòng spam dòng 1315).
   - Xuất báo cáo thống kê số lượng bản ghi sạch & cảnh báo các bản ghi test (`product_categories` `test`, `ABC`) để người dùng duyệt.
2. Viết unit test kiểm tra mọi file JSON trong `src/mocks/data/*.json` parse pass 100% qua Zod Schema.

### Task 2.2 – Kiến Trúc 3 Lớp (`src/features/<entity>/`)
Tạo đủ 5 file (`schema.ts`, `repository.ts`, `mock.repo.ts`, `db.repo.ts` stub, `service.ts`) và đăng ký vào `src/lib/repo-factory.ts` cho:
- `settings`, `navigation`, `categories`, `products` (kèm `product_tabs` & `product_votes`), `articles` (kèm `article_categories`), `pages`, `banners`, `partners`, `supports`, `leads`.
- Viết helper `src/lib/sanitize-html.ts` và `src/lib/i18n.ts` dùng chung VI/EN.

### Task 2.3 – Layout & UI Components Dùng Chung (`src/components/`)
- `<SiteHeader variant="transparent | navy | light" locale="vi | en" />`: Logo **CIC Since 1990**, Mega-menu danh mục phần mềm động từ `service`, nút chuyển `VI | EN`, menu mobile đóng bằng click & `Escape`.
- `<SiteFooter locale="vi | en" />`: Thông tin CIC từ `settingsService`, cột danh mục phần mềm, mạng xã hội.
- `<SupportWidget />`: Chuyên viên hỗ trợ Bắc/Nam (Điện thoại / Zalo / Email — bỏ Skype/Yahoo).
- `<ConsultationForm />`, `<Breadcrumb />`, `<PageBanner />`, `<SafeHtml />`.

### Task 2.4 – Dựng Đầy Đủ Storefront `T01..T10` (VI & EN)
- `/` & `/en` (`T01`)
- `/san-pham`, `/san-pham/[category]`, `/san-pham/[category]/[slug]` & route EN tương ứng (`T02..T04`)
- `/tin-tuc`, `/tin-tuc/[slug]`, `/dao-tao` & route EN tương ứng (`T05..T07`)
- `/gioi-thieu/[slug]`, `/lien-he`, `/tim-kiem` & route EN tương ứng (`T08..T10`)

### Task 2.5 – Dynamic Redirects, SEO & Visual Audit
- Hoàn thiện `redirects` map từ `.html` cũ (`routes.php`), `sitemap.ts`, `robots.ts`, `hreflang`, JSON-LD (`Product`, `Article`, `BreadcrumbList`).
- Chạy Visual Audit bằng Chrome DevTools MCP trên Desktop (`1440x900`) và Mobile (`375x812`) cho cả VI và EN.
- Chạy `npm run ci:gate` + `npm run build`, cập nhật `docs/04-task-board.md` & `docs/07-nhat-ky-lam-viec.md`.
