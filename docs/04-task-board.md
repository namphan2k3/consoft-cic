# 04. Task Board Dự Án `consoft-web` (CIC)

**Giai đoạn hiện tại:** Hoàn tất **Phase 0, Phase 1 & Phase 2** → Sẵn sàng bước sang **Phase 3: PostgreSQL Cô Lập (`consoft_web`), ETL Production & `DATA_SOURCE=db`**  
**Ký hiệu:** ⬜ Chưa làm · 🔄 Đang làm · ✅ Hoàn thành

## Các Mốc Kiểm Soát Lớn
- **Phase 0:** Kiểm toán di sản (`consoft_db.sql` 32 bảng, `routes.php`), chốt bảng chuyển đổi, ADRs → ✅ **HOÀN THÀNH**
- **Phase 1:** Khởi tạo `D:\Workspace\consoft-web`, Design Tokens CIC, Logo **CIC Since 1990**, Rules/Workflows/Docs & `ci:gate` → ✅ **HOÀN THÀNH**
- **Phase 2:** ETL trích xuất dữ liệu thật song ngữ VN/EN vào `src/mocks/data/*.json` + Storefront động + Visual Audit → ✅ **HOÀN THÀNH**
- **Phase 3:** Triển khai PostgreSQL cô lập `consoft_web` + ETL Production + Chuyển `DATA_SOURCE=db` → ⬜ **TIẾP THEO**
- **Phase 4:** Hệ thống CMS `/admin` Zero-Trust + Kiểm toán bảo mật + Cutover `consoft.vn` → ⬜ Chưa bắt đầu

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
- [ ] ⬜ Viết SQL Migrations `0001..0006` trong schema `consoft_web` (15 bảng, index, RLS, triggers).
- [ ] ⬜ Hoàn thiện script `db:migrate`, `db:migrate:legacy`, đồng bộ media đang dùng lên `consoft-media`.
- [ ] ⬜ Hoàn thiện `db.repo.ts` cho toàn bộ thực thể và `POST /api/leads` (chống spam/honeypot/rate-limit + SMTP).
- [ ] ⬜ Chuyển đổi từng thực thể `DATA_SOURCE_<ENTITY>=db`, chạy test đối soát đồng dạng `mock` vs `db`.

## Phase 4: CMS `/admin` Zero-Trust, Kiểm Toán & Golive
- [ ] ⬜ Admin Auth HMAC + RBAC (`super_admin | editor | sales`) + `requireAdminApiAuth` trên 100% API quản trị.
- [ ] ⬜ CMS UI System (`<AdminWorkspaceShell />`, `<AdminDataTable />` cấm cuộn ngang `<= 960px`, `<AdminConfirmDialog />`, `<AdminSeoBox />` 3 cấp).
- [ ] ⬜ Hoàn thiện các màn hình quản trị thay thế `AdminCP` cũ (Leads, Products + Tabs, Categories, Articles, Banners, Partners, Supports, Pages, Media, SEO/Redirects, Settings, Users/Audit Logs).
- [ ] ⬜ Kiểm toán bảo mật, đối chiếu 301 Redirects & Cutover Production.
