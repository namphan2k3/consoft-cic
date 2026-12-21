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
