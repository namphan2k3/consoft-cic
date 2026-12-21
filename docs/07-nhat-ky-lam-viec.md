# 07. Nhật Ký Phiên Làm Việc (`consoft-web`)

> File này bắt buộc được cập nhật ở **MỌI** lượt hoàn thành task (theo `AGENTS.md` mục 0.3). Mục mới nhất luôn đặt lên đầu Phần 2.

---

## Phần 1. Thông Tin Dự Án
- **Workspace mới:** `D:\Workspace\consoft-web`
- **Kho di sản chỉ đọc:** `D:\Workspace\consoft` (`httpdocs/` 8.054 file + `db/consoft_db.sql` 32 bảng, 4.822 bản ghi)
- **Tông màu chuẩn:** `D:\Workspace\CIC\old_page\cic-web\src\shared\tokens\colors.ts` (`#EA580C` / `#0B1B36`)
- **Logo:** `public/assets/cic-logo-since-1990.png` (CIC Since 1990)
- **Database đích:** PostgreSQL cô lập schema `consoft_web` + Storage `consoft-media`

---

## Phần 2. Lịch Sử Phiên Làm Việc

## [2026-12-21 14:45] – Phase 2A (Task 2.1 & 2.2): ETL Dữ Liệu Thật, Media Proxy & 9 Module 3 Lớp
- **Phạm vi thay đổi:**
  - Hoàn tất `scripts/etl-legacy-to-mock.py` (parse SQL + byte-accurate PHP `unserialize()` + sanitize HTML + bỏ secrets). Xuất 12 file JSON (43,99 MB UTF-8 sạch, lọc 211 spam `contacts`, giữ 2.509 clean leads, 677 redirects `.html`, `0` thẻ `<script>`, đánh dấu `test`/`abc` là `draft`, sửa dấu backtick thừa ở SEO title SAP2000).
  - Thêm `src/lib/sanitize-html.ts`, `src/lib/i18n.ts`, `src/lib/mock-loader.ts`, và proxy media chỉ đọc `src/app/uploads/[...path]/route.ts` (ADR-008).
  - Triển khai đủ 5 file kiến trúc 3 lớp cho 9 thực thể (`categories`, `products`, `articles`, `pages`, `banners`, `partners`, `supports`, `settings`, `leads`), đăng ký vào `src/lib/repo-factory.ts`, và thêm `POST /api/leads`.
  - Tạo module doc `docs/features/01-etl-va-du-lieu-di-san.md`, thêm ADR-008, cập nhật `docs/00`, `04`, `11`.
  - Viết unit test `tests/unit/etl-and-services.test.ts`.
- **Kết quả kiểm thử:**
  - `npm run security:secrets`: PASSED (126 file trong Git, 0 secrets).
  - `npm run typecheck`: PASSED (0 lỗi).
  - `npm run lint`: PASSED (`No ESLint warnings or errors`).
  - `npm test`: PASSED (`2/2` file, `18/18` tests — gồm `governance.test.ts` + `etl-and-services.test.ts`).
  - `npm run build`: PASSED (Next.js 14.2.35 compiled successfully, routes `/`, `/_not-found`, `/api/leads`, `/uploads/[...path]`, `D:` còn trống 1.48 GB).
- **Việc tiếp theo:** Triển khai Phase 2B (Global Shell đúng nhận diện `consoft.vn` + Storefront `T01..T09` VI/EN + đối chiếu song song bằng Chrome DevTools MCP).

## [2026-12-21 14:25] – Phân Tích Chức Năng Thực Tế `consoft.vn` (Code + Live MCP) & Khóa Rule Kế Thừa Nhận Diện
- **Phạm vi thay đổi:**
  - Đọc toàn bộ frontend controllers/views PHP thực tế (`header.php`, `slider.php`, `home.php`, `footer.php`, `indexcontroller.php`, `products.php`, `products/detail.php`, `productfromcategory.php`, `products_by_categories.php`, `news/listnews.php`, `contact.php`, `vote.php`).
  - Dùng **Chrome DevTools MCP** mở và chụp screenshot trực tiếp `https://consoft.vn/`, `/csi/sap2000.html`, `/pm-ket-cau.html`, `/tin-tuc.html`, `/hinh-anh.html` ở `1440×900`.
  - Cập nhật `src/config/site.ts` (bổ sung Hotline 2, Zalo, đầy đủ Chi nhánh TP.HCM `36 Nguyễn Huy Lượng`).
  - Khóa chặt rule **Visual Identity Continuity** + **so sánh song song bằng Chrome DevTools MCP** vào `AGENTS.md`, `.agent/rules/{01,03,04}.md`, `.agent/workflows/visual-audit.md`, `docs/05-quyet-dinh.md` (ADR-007).
  - Cập nhật chính xác toàn bộ phân tích chức năng, cấu trúc 7 tab SP, menu thực tế từ `product_categories`, danh sách 10 lỗi cũ cần sửa và code chết loại bỏ vào `docs/{01,02,06}.md`, `docs/features/01..04.md`, `docs/templates/ui-templates-matrix.md` và Plan Phase 2.
- **Kết quả kiểm thử:** Chạy `npm run ci:gate` ngay sau khi cập nhật.
- **Việc tiếp theo:** Chờ người dùng duyệt báo cáo phân tích chức năng rồi triển khai Phase 2 (Task 2.1 ETL → Task 2.5 MCP Visual Audit đối chiếu song song).

## [2026-12-21 14:15] – Phase 0 & Phase 1: Khởi tạo Base Next.js, Design Tokens CIC, Rules, Docs & Governance Gate
- **Phạm vi thay đổi:**
  - Hoàn tất Phase 0 (kiểm toán 32 bảng MySQL cũ, `routes.php`, chốt 6 ADRs trong `docs/05-quyet-dinh.md`).
  - Khởi tạo dự án mới `D:\Workspace\consoft-web` (Git branch `main`), sao chép font cục bộ `Noto Sans`, logo **CIC Since 1990** và `favicon.ico`.
  - Áp dụng bộ màu thương hiệu CIC (`#EA580C` / `#0B1B36`), HTTP Security Headers và 18 quy tắc 301 Redirect `.html` gốc.
  - Dựng trọn bộ Hiến pháp `AGENTS.md`, `.agent/rules/01..05.md`, `.agent/workflows/*`, tài liệu `docs/00..08`, `docs/11`, `docs/cms/01..03`, `docs/features/01..04`, `docs/templates/ui-templates-matrix.md` và Plan Phase 2.
  - Thiết lập `scripts/secret-scan.mjs` và `tests/unit/governance.test.ts` trong `npm run ci:gate`.
- **Danh sách file chính tạo mới:** `package.json`, `next.config.mjs`, `tailwind.config.ts`, `tsconfig.json`, `vitest.config.ts`, `.env.example`, `src/config/site.ts`, `src/lib/{env,types,repo-factory}.ts`, `src/app/{globals.css,layout.tsx,page.tsx,not-found.tsx,error.tsx}`, `AGENTS.md`, `.agent/**`, `docs/**`, `scripts/secret-scan.mjs`, `tests/unit/**`, `supabase/migrations/0000_readme.md`.
- **Kết quả kiểm thử:**
  - `npm run security:secrets`: PASSED (61 file trong Git, 0 phát hiện rò rỉ; `.env.local` không bị theo dõi).
  - `npm run typecheck`: PASSED (0 lỗi).
  - `npm run lint`: PASSED (`No ESLint warnings or errors`).
  - `npm test`: PASSED (`tests/unit/governance.test.ts` — 9/9 passed).
  - `npm run build`: PASSED (Next.js 14.2.35 compiled successfully, `/` static 5.34 kB / First Load JS 101 kB, `D:` còn trống 1.57 GB).
- **Việc tiếp theo:** Triển khai Phase 2 theo `docs/superpowers/plans/2026-12-21-phase-2-storefront-mockup-plan.md` (bắt đầu bằng Task 2.1: script ETL trích xuất dữ liệu sạch VN/EN từ `consoft_db.sql` vào `src/mocks/data/*.json`).
