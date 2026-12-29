# 11. Nhật Ký Update Production (`consoft_web`)

> **Bắt buộc ghi bổ sung** mỗi khi thay đổi Database (`supabase/migrations/**`), Auth/RBAC, Biến môi trường (`.env.example`), Storage (`consoft-media`), ETL Production hoặc script Deploy (`scripts/**`).
> Toàn bộ SQL Production bắt buộc cô lập trong schema **`consoft_web`**.
>
> **⚠️ LƯU Ý QUAN TRỌNG – DB HIỆN TẠI CHỈ LÀ DB DEMO/STAGING:**
> Cơ sở dữ liệu Supabase `consoft_web` đang kết nối hiện tại **chỉ là môi trường Demo** để kiểm thử và nghiệm thu giao diện/CMS. Trước khi Go-Live chính thức lên `consoft.vn`, bắt buộc thực hiện lại quy trình **seed đầy đủ dữ liệu** sang DB Production theo checklist bên dưới.

---

## Checklist Seed Đủ Data Lên Production (Cutover)
> **Tài liệu Runbook chi tiết đầy đủ cho DevOps (biến môi trường, số liệu media `3.758` tệp / `779,76 MB`, `22` bộ cài lớn, `4` tệp thiếu sẵn, kiểm tra hậu kiểm & rollback):** xem [12-huong-dan-devops-cutover-production.md](12-huong-dan-devops-cutover-production.md).

1. **Đồng bộ bản dump mới nhất từ web cũ (nếu có phát sinh dữ liệu mới):**
   - Xuất lại `consoft_db.sql` mới nhất từ server cũ vào `${LEGACY_DATA_ROOT}/db/consoft_db.sql`.
   - Chạy `python scripts/etl-legacy-to-mock.py` để tái tạo toàn bộ `src/mocks/data/*.json` (bao gồm cả video `watch` của 14 sản phẩm và lọc spam `contacts`).
2. **Cấu hình biến môi trường Production (chỉ đặt trên host/secret manager, tuyệt đối không commit Git):**
   - `DATA_SOURCE=db`, `SUPABASE_DB_SCHEMA=consoft_web`, `SUPABASE_STORAGE_BUCKET=consoft-media`, `NEXT_PUBLIC_SITE_URL=https://consoft.vn`.
   - `DATABASE_URL` / `SUPABASE_URL` / `SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` trỏ về **DB Production chính thức**.
   - `ADMIN_SESSION_SECRET` mới ngẫu nhiên `>= 32` ký tự.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_FROM_NAME`, `LEAD_NOTIFICATION_EMAIL`.
   - `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY`.
3. **Chạy migration & seed đầy đủ dữ liệu lên Production theo đúng thứ tự:**
   ```bash
   npm run db:migrate
   npm run db:seed:legacy
   npm run db:seed:legacy-users
   npm run media:sync
   npm run db:verify:parity
   ```
   *(Chạy thêm `npm run admin:create-user` nếu cần tạo tài khoản kỹ thuật ngoài 4 tài khoản quản trị cũ `@vananh`, `@admin`, `@nguyenthanhtu`, `@tuandinh`. Lưu ý `db:seed:legacy-users` không ghi đè các tài khoản đã nâng cấp sang `scrypt$`.)*
4. **Kiểm tra sau seed trên domain thật `https://consoft.vn`:**
   - Vào `/admin/settings` → bấm **Kiểm tra kết nối SMTP** xác nhận kết nối thành công.
   - Mở `/lien-he` và tab **Dùng thử / Báo giá** xác nhận Google reCAPTCHA v2 hiển thị ô tick bình thường (không còn cảnh báo tên miền như trên `localhost`).
   - Đăng nhập thử các tài khoản quản trị cũ để hệ thống tự động nâng cấp mật khẩu `legacy-md5$` → `scrypt$`.
   - Kiểm tra 12/12 bảng đạt parity 100%, và gỡ tài khoản demo tạm (nếu không dùng trên Production).

---

## [2026-12-29] – Đưa 3.758 tệp media (`public/uploads/`) lên Git & bổ sung luồng clone `pg_dump`
- **Phạm vi (Media / DevOps Scripts / Docs):**
  - Sao chép đúng **3.758 tệp ảnh & PDF đang được tham chiếu (`779,76 MB`, tối đa `8,45 MB/tệp`)** từ kho di sản vào `public/uploads/` trên Git để DevOps chỉ cần `git clone` là hiển thị đủ 100% ảnh/PDF mà không cần `LEGACY_DATA_ROOT` (vẫn bỏ `22` bộ cài `.exe/.zip/.rar` nặng do giới hạn `100 MB/tệp` của GitHub).
  - Gia cố `scripts/secret-scan.mjs` (`maxBuffer: 16 MB`, bổ sung `.bmp` vào danh sách nhị phân bỏ qua) và cho `scripts/media-audit-and-sync.mjs` tự fallback sang `public/uploads/` khi không có `LEGACY_DATA_ROOT`.
  - Bổ sung **Phương án A (clone thẳng schema `consoft_web` bằng `pg_dump` từ `DATABASE_URL` Demo)** vào `docs/12-huong-dan-devops-cutover-production.md` và cập nhật `README.md`.
- **Tác động Production DB:** Không thay đổi schema SQL.

## [2026-12-24] – Đồng bộ `force-dynamic` cho 7 route truy vấn DB & hướng dẫn DevOps
- **Phạm vi (Build / SSR):**
  - Thêm `export const dynamic = "force-dynamic";` cho 7 route truy vấn DB (`/`, `/en`, `/lien-he`, `/en/contact`, `/san-pham`, `/en/products`, `/sitemap.xml`) và bổ sung `revalidatePath("/sitemap.xml")` trong `src/lib/revalidate-storefront.ts`.
  - Đảm bảo CI/Docker `next build` không phụ thuộc kết nối DB sống, đồng thời `/sitemap.xml` và trang chủ/liên hệ/danh mục luôn phản ánh dữ liệu mới nhất khi chạy nhiều replica.
  - Gắn mục **Triển khai Production (DevOps)** trỏ trực tiếp tới `docs/12-huong-dan-devops-cutover-production.md` ngay trong `README.md`.
- **Tác động Production DB:** Không thay đổi schema SQL.

## [2026-12-24] – Đồng bộ 4 tài khoản quản trị cũ (`0007`) & Tích hợp reCAPTCHA v2 + SMTP
- **Phạm vi (DB & Auth):**
  - Thêm migration `supabase/migrations/0007_admin_users_legacy_login.sql` (bổ sung cột `username` `UNIQUE` case-insensitive khi khác null, bỏ constraint `email UNIQUE` cứng để giữ 2 tài khoản cũ dùng chung email).
  - Thêm script `scripts/db-seed-legacy-users.mjs` (`npm run db:seed:legacy-users`) đọc trực tiếp bảng `users` (`status = 1`) từ `${LEGACY_DATA_ROOT}/db/consoft_db.sql` (không hardcode hash/mật khẩu trong Git).
  - Hỗ trợ đăng nhập bằng `username` hoặc `email` tại `/admin/login` và tự động nâng cấp mật khẩu `legacy-md5$` → `scrypt$` ngay lần đăng nhập đúng đầu tiên.
- **Phạm vi (Email SMTP & Chống Spam):**
  - Tích hợp **Google reCAPTCHA v2** (`src/components/ui/recaptcha-widget.tsx`, `verifyRecaptchaToken()` trong `src/lib/lead-notifications.ts`, mở allowlist CSP trong `next.config.mjs`).
  - Tích hợp **Nodemailer SMTP** (`src/lib/lead-mailer.ts`) gửi song song 2 thư (báo quản trị viên + tự động xác nhận VI/EN cho khách), thêm trường `leadNotificationEmail` vào `site_settings`, và thêm nút **Kiểm tra kết nối SMTP** qua `POST /api/admin/settings/test-email`.
  - Bổ sung các biến `SMTP_SECURE`, `SMTP_FROM_NAME`, `LEAD_NOTIFICATION_EMAIL`, `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY` vào `.env.example` (giá trị thật chỉ nằm trong `.env.local` / env server).
- **Gia cố script cho DevOps Cutover:**
  - Cập nhật `scripts/etl-legacy-to-mock.py` xuất tự động `leadNotificationEmail` từ `configs.general` khi chạy lại ETL từ dump SQL mới.
  - Cập nhật `scripts/media-audit-and-sync.mjs` tự bật SSL khi kết nối remote PostgreSQL/Supabase Cloud trong lúc chạy `npm run media:sync`.
  - Tạo Runbook đầy đủ tại `docs/12-huong-dan-devops-cutover-production.md`.
- **Tác động Production DB:** Đã áp dụng `0007` và seed 4 tài khoản cũ lên **DB Demo** hiện tại. Khi Go-Live cần chạy lại đủ bộ lệnh trong **Checklist Seed Đủ Data Lên Production** ở đầu tài liệu.

## [2026-12-23] – Phase 4 Wave 4D: Thư viện ảnh, SEO/Chuyển hướng, Cài đặt, Tài khoản & Lịch sử thao tác
- **Phạm vi:**
  - Hoàn thiện 5 phân hệ cuối cùng của CMS: `/admin/media` (`POST /api/upload` dual-mode Supabase Storage / local fallback `public/uploads/cms/`, kiểm tra magic-bytes + chặn SVG/file thực thi), `/admin/seo` (CRUD redirects + dynamic catch-all `[...legacy]`), `/admin/settings` (`super_admin`), `/admin/users` (`super_admin` kèm chốt cấm tự khóa/xóa & `super_admin` cuối cùng), `/admin/logs` (`super_admin` + xuất CSV tiếng Việt).
  - Thêm `AdminMediaLibraryModal` tích hợp vào `AdminImageField` và kích hoạt đủ 14/14 mục sidebar + 6/6 thẻ KPI.
  - Thêm `.gitignore` dòng `public/uploads/cms/` để không commit ảnh tạm local.
- **Tác động Production DB:** Không thay đổi schema SQL; sử dụng trực tiếp `consoft_web.{media_assets,redirects,site_settings,admin_users,audit_logs}`.

## [2026-12-23] – Phase 4 Wave 4C: Tin tức, Chuyên mục, Trang tĩnh, Banner, Đối tác & Hỗ trợ
- **Phạm vi:**
  - Mở rộng CRUD 3 lớp + **Atomic Partial PATCH** cho `articles`, `article_categories`, `pages`, `banners`, `partners`, `supports`; thêm 12 API route `/api/admin/**` (`requireAdminApiAuth(req, "editor")`).
  - Sửa sắp xếp `listNews()`, `getRelatedNews()`, `searchArticles()` theo `publishedAt` mới nhất lên đầu và hỗ trợ mọi chuyên mục `isNewsRoot = true`.
  - Thêm route động storefront `/trang/[slug]`, `/en/pages/[slug]` và liên kết `contact-view.tsx` tới trang tĩnh `contact`.
  - Bổ sung 5 phân hệ CMS đúng chuẩn ADR-010 (trang riêng 2 cột cho Bài viết & Trang tĩnh; modal gọn cho Chuyên mục, Banner, Đối tác, Hỗ trợ).
- **Tác động Production DB:** Không thay đổi schema SQL; sử dụng trực tiếp các bảng `consoft_web.{article_categories,articles,pages,banners,partners,supports,audit_logs}`.

## [2026-12-23] – Phase 4 Wave 4B (UX Polish): Trang riêng cho form dài & Làm gọn Sidebar CMS
- **Phạm vi:**
  - Làm mới `AdminWorkspaceShell` (`w-[264px]`, thanh cuộn tối mảnh `.cic-sidebar-scroll`, active vạch cam trái dịu mắt, nhãn ngắn không cắt chữ, gom mục chưa mở vào `Chức năng sắp ra mắt`).
  - Thêm `AdminEditorHeader` dùng chung và chuyển toàn bộ form **Danh mục**, **Sản phẩm**, **Các mục tính năng** từ Modal sang các trang riêng 2 cột (`/admin/categories/new`, `/admin/categories/[id]`, `/admin/products/new`, `/admin/products/[id]`, `/admin/products/[id]/features`).
  - Ghi nhận quy chuẩn Full-Page Editor vs Modal gọn trong `docs/cms/03` và `ADR-010`.
- **Tác động Production DB:** Không thay đổi schema SQL hay API; chỉ tối ưu giao diện quản trị và routing App Router.

## [2026-12-23] – Phase 4 Wave 4B: Danh mục, Sản phẩm, Tabs Tính năng & Nâng cấp TipTap v2
- **Phạm vi:**
  - Nâng cấp `RichTextEditor` (tách `rich-text-toolbar.tsx`), sửa đồng bộ VI/EN, thanh thao tác bảng đầy đủ, đường kẻ ngang, căn đều, xóa định dạng, chế độ toàn màn hình, đếm từ/ký tự và kiểm tra an toàn link/ảnh/YouTube.
  - Bổ sung `normalizeVideoEmbedInput`, `extractYouTubeVideoId`, `isSafeLinkUrl`, `isSafeImageUrl` trong `src/lib/sanitize-html.ts`.
  - Hoàn thiện CRUD 3 lớp + **Atomic Partial PATCH** cho `categories`, `products`, `product_features`; thêm 6 API route `/api/admin/categories/**` & `/api/admin/products/**` (`requireAdminApiAuth(req, "editor")`).
  - Thêm `/admin/categories`, `/admin/products` (4 tab form + 2 editor TipTap độc lập + quản lý tài liệu/video/tính năng & ảnh phụ).
- **Tác động Production DB:** Không thay đổi schema SQL; sử dụng trực tiếp các bảng `consoft_web.categories`, `products`, `product_features`, `audit_logs`.

## [2026-12-23] – Phase 4 Wave 4A: CMS Auth Zero-Trust, TipTap RichTextEditor, Dashboard & Leads CRUD
- **Phạm vi:**
  - Cài đặt bộ **TipTap v2** (`@tiptap/react`, starter-kit, table, image, link, youtube, underline, text-align, color).
  - Bổ sung `updateOne`, `deleteOne`, `count` vào `src/lib/db-client.ts`.
  - Thêm `admin-password.ts` (`scrypt`), `admin-session.ts` (`HMAC-SHA256`), `admin-auth.ts` (`requireAdminApiAuth` / `getServerAdminSession`), CLI `scripts/admin-create-user.mjs` (`npm run admin:create-user`).
  - Thêm module 3 lớp `admin-users`, `audit-logs`, `dashboard`, nâng cấp CRUD cho `leads`.
  - Thêm 6 API route `/api/admin/**` (100% kiểm tra auth trừ `/auth/login`) và 3 màn hình `/admin/login`, `/admin`, `/admin/leads`.
- **Tác động Production DB:** Không thêm/sửa migration; sử dụng trực tiếp các bảng `consoft_web.admin_users`, `consoft_web.audit_logs`, `consoft_web.leads` đã có.

## [2026-12-21] – Phase 3: SQL Migrations `0001..0006` (`consoft_web`), Dual DB Adapter, CLI Scripts & API Hardening
- **Phạm vi:**
  - Thêm `supabase/migrations/0001_init_schema_and_enums.sql` đến `0006_rls_and_grants.sql` (cô lập 100% trong schema `consoft_web`, 16 bảng, 100% bật RLS, không đụng schema khác).
  - Thêm dependency `pg` / `@types/pg`, `src/lib/db-client.ts` (**ADR-009**), module 3 lớp `src/features/redirects/`, và hoàn thiện 10/10 `db.repo.ts`.
  - Cập nhật `src/lib/env.ts` (bổ sung `DATA_SOURCE_REDIRECTS`, `TURNSTILE_SECRET_KEY`; giữ guard chặt trên Production).
  - Gia cố `POST /api/leads` (rate-limit 8 req/10m/IP, Turnstile optional, structured log) và nâng cấp `/uploads/[...path]` dual-mode (`mock` local proxy ↔ `db` Supabase Storage `consoft-media` redirect 302).
  - Thêm 4 script CLI: `scripts/db-migrate.mjs`, `scripts/db-seed-legacy.mjs`, `scripts/media-audit-and-sync.mjs`, `scripts/db-verify-parity.mjs`.
- **Tác động Production DB:** Chưa chạy migration trên DB sống (giữ `DATA_SOURCE=mock` mặc định). Toàn bộ script đã test `--dry-run`, `media:audit` và unit/parity test (`22/22` passed).
- **Lệnh triển khai khi có kết nối DB:** `npm run db:migrate && npm run db:seed:legacy && npm run db:verify:parity`.

## [2026-12-21] – Wave 2B: Dynamic 301 Redirects (`next.config.mjs`), `robots.ts` & `sitemap.ts`
- **Phạm vi:** Gộp 677+ quy tắc 301 Redirect từ `src/mocks/data/redirects.json` vào `next.config.mjs` (đã khử trùng lặp và lọc ký tự hợp lệ), thêm `images: { unoptimized: true }`, `src/app/robots.ts`, `src/app/sitemap.ts`.
- **Tác động Production DB:** Chưa tác động Production DB (`DATA_SOURCE=mock`).

## [2026-12-21] – Wave 2A: Thêm ETL Pipeline, Route `/uploads/[...path]` & `POST /api/leads`
- **Phạm vi:** Thêm `scripts/etl-legacy-to-mock.py` (chỉ đọc `D:\Workspace\consoft\db\consoft_db.sql`), Route Handler `src/app/uploads/[...path]/route.ts` (chặn traversal & file thực thi, `ADR-008`), và `POST /api/leads` (Zod validation + honeypot anti-spam).
- **Tác động Production DB:** Chưa tác động Production DB (`DATA_SOURCE=mock`). Lưu ý khi lên Phase 3: đổi `/uploads/[...path]` sang Storage `consoft-media` và nối `dbLeadRepo` + rate-limit/Turnstile + SMTP mới.

## [2026-12-21] – Khởi tạo cấu hình môi trường & Quy hoạch schema cô lập `consoft_web`
- **Phạm vi:** Thiết lập `.env.example` (khai báo `SUPABASE_DB_SCHEMA=consoft_web`, `SUPABASE_STORAGE_BUCKET=consoft-media`, `LEGACY_DATA_ROOT=D:/Workspace/consoft`), Production Env Guard (`src/lib/env.ts`) và quy ước migration tại `supabase/migrations/0000_readme.md`.
- **Tác động Production DB:** Chưa có migration SQL nào được chạy; Production `consoft.vn` hiện tại hoàn toàn không bị tác động.
- **Lưu ý bảo mật cho Ops:** Sau khi cutover nên đổi mật khẩu Plesk, đổi mật khẩu MySQL `consoft_dbuser` và đóng truy cập công khai cổng `3306` trên server Windows cũ.
