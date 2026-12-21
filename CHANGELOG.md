# Changelog – `consoft-web` (CIC)

Mọi thay đổi quan trọng của dự án được ghi nhận theo chuẩn Keep a Changelog.

## [Unreleased]
- Chuẩn bị Phase 2: ETL trích xuất JSON sạch song ngữ VN/EN từ `D:\Workspace\consoft\db\consoft_db.sql` và dựng Storefront động (`DATA_SOURCE=mock`).

## [0.1.0] - 2026-12-21
### Added
- **Phase 0 – Legacy Audit & ADRs:** Kiểm toán toàn bộ 32 bảng MySQL di sản (`consoft_db.sql`) và routes CodeIgniter (`routes.php`); chốt bảng chuyển đổi về 15 bảng PostgreSQL trong schema cô lập `consoft_web` (`docs/02-data-model.md`) và danh mục 301 Redirects SEO (`docs/01-sitemap.md`).
- **Phase 1 – Foundation & Governance:** Khởi tạo dự án Next.js 14.2 + React 18 + TypeScript `strict` + Tailwind CSS tại `D:\Workspace\consoft-web`.
- Áp dụng bộ màu thương hiệu CIC (`#EA580C` / `#0B1B36` từ `cic-web`), font cục bộ `Noto Sans` và logo mới **CIC Since 1990**.
- Thiết lập trọn bộ Hiến pháp `AGENTS.md`, `.agent/rules/01..05.md`, `.agent/workflows/*`, `docs/00..08`, `docs/11`, `docs/cms/01..03`, `docs/features/01..04`, `docs/templates/ui-templates-matrix.md` và kế hoạch chi tiết Phase 2.
- Xây dựng cổng kiểm soát tự động `npm run ci:gate` (`scripts/secret-scan.mjs` + `typecheck` + `lint --max-warnings=0` + `tests/unit/governance.test.ts`).
