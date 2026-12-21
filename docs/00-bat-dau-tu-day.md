# Bắt Đầu Từ Đây (`consoft-web` – CIC)

## 1. Dự Án Là Gì?
Hệ thống Website B2B & Quản trị Nội dung Động (CMS) thế hệ mới của **CÔNG TY CỔ PHẦN CÔNG NGHỆ VÀ TƯ VẤN CIC** (*"Nhịp bước cùng công nghệ."*), chuyển đổi toàn diện từ website di sản `consoft.vn` (CodeIgniter PHP + MySQL 5.7 tại `D:\Workspace\consoft`) sang **Next.js 14 + TypeScript `strict` + Tailwind CSS + PostgreSQL cô lập (`consoft_web`)**.

- **Nhận diện mới:** Theo tông màu `D:\Workspace\CIC\old_page\cic-web` (`#EA580C` Orange & `#0B1B36` Deep Navy) + logo **CIC Since 1990**. Không dùng lại tông màu cũ của `consoft.vn`.
- **Ngôn ngữ:** Song ngữ đầy đủ **Tiếng Việt (`/`)** và **Tiếng Anh (`/en`)** từ dữ liệu thật `vn_*` / `en_*`.

## 2. Phương Pháp Triển Khai (Mock-First, Zero-UI-Rewrite)
```
Giao diện (Server/Client)  →  service.ts  →  repository.ts  →  mock.repo.ts | db.repo.ts
```
1. Trích xuất dữ liệu sạch song ngữ VN/EN từ `D:\Workspace\consoft\db\consoft_db.sql` vào `src/mocks/data/*.json` (validate bằng Zod).
2. Dựng toàn bộ Storefront động trên `DATA_SOURCE=mock`.
3. Triển khai schema cô lập `consoft_web` trên PostgreSQL, nạp ETL Production, chuyển từng thực thể sang `DATA_SOURCE=db` mà **không sửa 1 dòng UI**.
4. Xây dựng hệ thống CMS `/admin` chuẩn Zero-Trust thay thế hoàn toàn `AdminCP` cũ.

## 3. Bản Đồ Tài Liệu (`docs/`)
| Muốn tra cứu nội dung gì? | Đọc tài liệu nào? |
| :--- | :--- |
| Hiến pháp bắt buộc cho AI | `../AGENTS.md` & `../.agent/rules/01..05.md` |
| Sitemap VI/EN & Bảng 301 Redirect từ `.html` cũ | `01-sitemap.md` |
| Kiểm toán 32 bảng MySQL cũ → 15 bảng PostgreSQL (`consoft_web`) | `02-data-model.md` |
| Kiến trúc 3 lớp `UI → service → repository` | `03-kien-truc.md` |
| Bảng tiến độ 5 Phase (Phase 0..4) | `04-task-board.md` |
| Hồ sơ quyết định kiến trúc & phạm vi (ADRs) | `05-quyet-dinh.md` |
| Đặc tả chức năng Storefront & từng module | `06-chuc-nang-he-thong.md` & `features/01..07*.md` |
| Tài liệu module ETL & Dữ liệu di sản (`ADR-008`) | `features/01-etl-va-du-lieu-di-san.md` |
| Tài liệu module Global Shell (Header/Nav 3 cấp/Marquee/Footer/Hotline) | `features/02-global-shell-va-header-footer.md` |
| Tài liệu module Trang chủ (Hero Slider 8 slide & SP nổi bật 3×2) | `features/03-trang-chu-hero-va-san-pham-noi-bat.md` |
| Tài liệu module Danh mục & Chi tiết SP 7 Tab (+ scrollspy & sub-tabs) | `features/04-danh-muc-va-san-pham-7-tab.md` |
| Tài liệu module Tin tức & Giới thiệu | `features/05-tin-tuc-va-gioi-thieu.md` |
| Tài liệu module Liên hệ (HN+HCM), Leads & Tìm kiếm | `features/06-lien-he-leads-va-tim-kiem.md` |
| Tài liệu SEO, 301 Redirects & Kết quả MCP Visual Audit | `features/07-seo-redirects-va-kiem-duyet-mcp.md` |
| Tài liệu module DB Cô Lập `consoft_web` & SQL Migrations `0001..0006` | `features/08-co-so-du-lieu-consoft-web-va-migrations.md` |
| Tài liệu module Lớp `db.repo.ts`, Dual DB Adapter (`ADR-009`) & Redirects 3 lớp | `features/09-lop-truy-van-db-repo-va-chuyen-doi-du-lieu.md` |
| Tài liệu module Đồng Bộ Media (`consoft-media`) & Bảo Vệ API Leads | `features/10-dong-bo-media-va-bao-ve-api-leads.md` |
| Tài liệu Hệ Thống Hiệu Ứng & Chuyển Động UI (theo từng trang) | `features/11-he-thong-hieu-ung-va-chuyen-dong-ui.md` |
| **Nhật ký phiên làm việc bắt buộc** | `07-nhat-ky-lam-viec.md` |
| Lộ trình Bảo mật Zero-Trust & SEO 3 cấp | `08-security-and-seo-roadmap.md` |
| **Nhật ký Update Production (`consoft_web`)** | `11-nhat-ky-update-production.md` |
| Đặc tả CMS `/admin` & UI System | `cms/01..03.md` |
| Ma trận Template giao diện `T01..T10` | `templates/ui-templates-matrix.md` |
| Kế hoạch triển khai chi tiết từng Phase | `superpowers/plans/*.md` |
