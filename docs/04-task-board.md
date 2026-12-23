# 04. Task Board Dự Án `consoft-web` (CIC)

**Giai đoạn hiện tại:** Hoàn tất **Phase 3 (Mã nguồn, Migrations, CLI Scripts & Parity Tests)** → Sẵn sàng kết nối DB sống (`DATABASE_URL` / `SUPABASE_URL`) và bước sang **Phase 4: CMS `/admin` Zero-Trust**  
**Ký hiệu:** ⬜ Chưa làm · 🔄 Đang làm · ✅ Hoàn thành

## Các Mốc Kiểm Soát Lớn
- **Phase 0:** Kiểm toán di sản (`consoft_db.sql` 32 bảng, `routes.php`), chốt bảng chuyển đổi, ADRs → ✅ **HOÀN THÀNH**
- **Phase 1:** Khởi tạo `D:\Workspace\consoft-web`, Design Tokens CIC, Logo **CIC Since 1990**, Rules/Workflows/Docs & `ci:gate` → ✅ **HOÀN THÀNH**
- **Phase 2:** ETL trích xuất dữ liệu thật song ngữ VN/EN vào `src/mocks/data/*.json` + Storefront động + Visual Audit → ✅ **HOÀN THÀNH**
- **Phase 3:** PostgreSQL cô lập `consoft_web` (`0001..0006`), Dual DB Adapter, 10/10 `db.repo.ts`, CLI Scripts & Parity Tests → ✅ **SẴN SÀNG NẠP DB SỐNG**
- **Phase 4:** Hệ thống CMS `/admin` Zero-Trust + Kiểm toán bảo mật + Cutover `consoft.vn` → ⬜ **TIẾP THEO**

---

## Phase 0: Kiểm Toán Di Sản & Chốt Kiến Trúc (Hoàn Thành ✅)
- [x] ✅ Khảo sát toàn bộ 32 bảng MySQL (`consoft_db.sql`, 4.822 bản ghi) và `routes.php`.
- [x] ✅ Phân loại bảng giữ/migrate (15 bảng nguồn → 15 bảng chuẩn `consoft_web`) vs bảng ngưng dùng (17 bảng).
- [x] ✅ Chốt 4 quyết định với người dùng (thư mục mới `D:\Workspace\consoft-web`, tông màu `cic-web` + logo **CIC Since 1990**, PostgreSQL cô lập `consoft_web`, song ngữ VN/EN & bỏ tính năng không dùng).

## Phase 1: Base Next.js 14, Tokens CIC, Docs, Rules & CI Gate (Hoàn Thành ✅)
- [x] ✅ Khởi tạo `D:\Workspace\consoft-web` + Git repository (`main`) + `.gitignore` (chặn `legacy/`, `.env.*`, `credentials/`).
- [x] ✅ Sao chép local font `Noto Sans` và bộ logo **CIC Since 1990** + `favicon.ico`.
- [x] ✅ Cấu hình Next.js 14.2.35, TypeScript `strict`, Tailwind CSS (CIC tokens `#EA580C` / `#0B1B36`), Vitest, ESLint, HTTP Security Headers & 301 Redirects gốc.
- [x] ✅ Viết các module nền: `src/config/site.ts`, `src/lib/env.ts`, `src/lib/types.ts`, `src/lib/repo-factory.ts`, `src/app/globals.css`, `layout.tsx`, `page.tsx`, `not-found.tsx`, `error.tsx`.
- [x] ✅ Thiết lập Hiến pháp `AGENTS.md`, `.agent/rules/01..05.md`, `.agent/workflows/*`, trọn bộ `docs/` và Kế hoạch chi tiết Phase 2.
- [x] ✅ Xây dựng cổng kiểm tra tự động `scripts/secret-scan.mjs` & `tests/unit/governance.test.ts` (`npm run ci:gate`).

## Phase 2: ETL Mock JSON & Storefront Động Song Ngữ (`DATA_SOURCE=mock`)
*(Kế hoạch chi tiết: `docs/superpowers/plans/2026-12-21-phase-2-storefront-mockup-plan.md`)*
- [x] ✅ Task 2.1: Viết script ETL (`scripts/etl-legacy-to-mock.py`) xuất dữ liệu thật sạch VN/EN từ `D:\Workspace\consoft\db\consoft_db.sql` vào `src/mocks/data/*.json` (sanitize HTML, giải mã PHP `serialize` của `configs`/`products`/`factories`, lọc 211 spam `contacts`, loại `<script>` PureChat, `0` leak script). Docs: `docs/features/01-etl-va-du-lieu-di-san.md`.
- [x] ✅ Task 2.2: Xây dựng đủ 5 file kiến trúc 3 lớp cho 9 thực thể (`categories`, `products`, `articles`, `pages`, `banners`, `partners`, `supports`, `settings`, `leads`), proxy media `/uploads/[...path]`, `POST /api/leads`, `src/lib/sanitize-html.ts`, `src/lib/i18n.ts` và unit test (`tests/unit/etl-and-services.test.ts`).
- [x] ✅ Task 2.3: Dựng Layout & UI Components dùng chung đúng nhận diện `consoft.vn` (`SiteTopBar`, `SiteNavBar` dropdown 3 cấp sạch, `PartnerMarquee`, `SiteFooter` 4 cột HN+HCM, `HotlineDrawer` Bắc/Nam, `PageBanner`, `SafeHtml`, `LeadForm`). Docs: `docs/features/02-global-shell-va-header-footer.md`.
- [x] ✅ Task 2.4: Dựng đầy đủ Storefront VI (`/`) & EN (`/en`) theo ma trận `T01..T09` (Trang chủ, Hub SP, Danh mục, Chi tiết SP 7 Tab + scrollspy + sub-tab ảnh, Tin tức, Giới thiệu, Liên hệ 2 bản đồ đúng địa chỉ, Tìm kiếm). Docs: `docs/features/03..06*.md`.
- [x] ✅ Task 2.5: Hoàn thiện 17 rule 301 ở `next.config.mjs` + catch-all O(1) `src/app/[...legacy]/page.tsx` cho 677+ URL `.html`, `robots.ts`, `sitemap.ts`, SEO `hreflang` & **Visual Audit song song bằng Chrome DevTools MCP** Desktop/Mobile. Docs: `docs/features/07-seo-redirects-va-kiem-duyet-mcp.md`.

## Phase 3: PostgreSQL Cô Lập (`consoft_web`), ETL Production & `DATA_SOURCE=db`
- [x] ✅ Viết SQL Migrations `0001..0006` cô lập trong schema `consoft_web` (16 bảng, FK, index, trigger `set_updated_at`, RLS an toàn role). Docs: `docs/features/08-co-so-du-lieu-consoft-web-va-migrations.md`.
- [x] ✅ Hoàn thiện bộ script CLI `db:migrate`, `db:seed:legacy`, `db:verify:parity`, `media:audit`, `media:sync` (đã test `--dry-run` & kiểm toán **3.758** file media = **779,76 MB**).
- [x] ✅ Xây dựng Dual DB Adapter `src/lib/db-client.ts` (`ADR-009`), tách module 3 lớp `redirects`, hoàn thiện **10/10 `db.repo.ts`**, gia cố `POST /api/leads` (rate-limit + Turnstile + structured notification hook) và nâng cấp `/uploads/[...path]` dual-mode (`mock | db`). Docs: `docs/features/09..10*.md`.
- [x] ✅ Viết kiểm thử tĩnh SQL + round-trip parity 10/10 thực thể (`tests/unit/phase3-db-layer.test.ts` — **22/22 tests passed**).
- [ ] ⬜ *(Chờ biến kết nối DB từ user)* Điền `DATABASE_URL` (PostgreSQL 18) hoặc `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` vào `.env.local`, chạy `npm run db:migrate && npm run db:seed:legacy && npm run db:verify:parity`, sau đó bật `DATA_SOURCE=db` (hoặc từng `DATA_SOURCE_<ENTITY>=db`).

## Phase 4: CMS `/admin` Zero-Trust, Kiểm Toán & Golive
- [x] ✅ **Wave 4A — Core CMS, Auth Zero-Trust, TipTap RichTextEditor, Dashboard & Leads CRUD:** `DbAdapter` CRUD, HMAC-SHA256 + `scrypt` RBAC, `admin_users`, `audit_logs`, `AdminWorkspaceShell`, `AdminDataTable`, `AdminConfirmDialog`, `AdminSeoBox`, `RichTextEditor` (TipTap v2), `/admin/login`, `/admin`, `/admin/leads`. Docs: `docs/cms/02-wave-4a-core-auth-va-leads.md`, `docs/cms/03-quy-chuan-ux-ngon-ngu-va-component-dung-chung.md`.
- [x] ✅ **Wave 4B — Danh mục, Sản phẩm & Tabs tính năng** (`/admin/categories`, `/admin/products`, nâng cấp `RichTextEditor` đa case + bảng/toàn màn hình/VI-EN sync, chuyển form dài sang trang riêng 2 cột). Docs: `docs/cms/04-wave-4b-danh-muc-va-san-pham.md`.
- [x] ✅ **Wave 4C — Tin tức, Chuyên mục, Trang tĩnh, Banner, Đối tác & Hỗ trợ** (`/admin/articles`, `/admin/pages`, `/admin/banners`, `/admin/partners`, `/admin/supports`, liên kết storefront `/trang/[slug]` & `/en/pages/[slug]`, sửa sắp xếp tin mới nhất theo `publishedAt`). Docs: `docs/cms/05-wave-4c-tin-tuc-trang-tinh-va-marketing.md`.
- [x] ✅ **Wave 4D — Media dual-mode, SEO/Redirects, Settings, Users & Audit Logs** (`/admin/media`, `/admin/seo`, `/admin/settings`, `/admin/users`, `/admin/logs`, `POST /api/upload`, `AdminMediaLibraryModal`, hoàn tất 14/14 màn hình CMS). Docs: `docs/cms/06-wave-4d-thu-vien-anh-seo-cai-dat-va-phan-quyen.md`.
- [ ] ⬜ Kiểm toán bảo mật, đối chiếu 301 Redirects & Cutover Production.
