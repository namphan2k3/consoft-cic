# Kế Hoạch Triển Khai Phase 2: ETL Mock JSON & Storefront Nhận Diện `consoft.vn` (`DATA_SOURCE=mock`)

**Ngày cập nhật:** 2026-12-21 (sau khi phân tích toàn bộ code PHP & kiểm tra live `https://consoft.vn` bằng Chrome DevTools MCP)  
**Nguyên tắc vàng:** Khách quen phải nhận ra ngay đây là `consoft.vn`, chỉ khác tech stack mới, màu CIC (`#EA580C` / `#0B1B36`), logo **CIC Since 1990**, và đã sửa hết lỗi cũ.

## Các Task Chi Tiết

### Task 2.1 – ETL Trích Xuất Dữ Liệu Sạch VN/EN Sang `src/mocks/data/*.json`
1. Viết `scripts/etl-legacy-to-mock.py` đọc chỉ đọc từ `D:\Workspace\consoft\db\consoft_db.sql`:
   - `product_categories` (67) → `categories.json` (giữ cây `parentId`, cờ `showProductsInMenu`, `showHome`; đánh dấu các mục test `test`/`ABC` là `draft`).
   - `products` (284) → `products.json`: giải mã PHP `serialize()` ở `properties` (`banner`, `vn_files`/`en_files`, `download`), tách `vn_dacdiem`/`en_dacdiem`, `vn_feature`/`en_feature` (`systemConfigHtml`), `linkyoutube` (`videoEmbedHtml`), sửa dấu backtick thừa ở SEO title SAP2000.
   - `factories` (518) → `product-features.json`: giải mã PHP `serialize()` ở `properties` để giữ nguyên **sub-tab ảnh + chú thích** (`subTabsJson`).
   - `articles` (398) + `categories` (6) → `articles.json` & `article-categories.json`.
   - `ads` (`gid=2`, `gid=8`) → `banners.json` (8 Hero Slides + banner trang trong).
   - `partners` (45) → `partners.json`.
   - `supports` (7) → `supports.json` (chia `north`/`south`).
   - `static_pages` (`footer` HN/HCM, `hotline`, `contact`) + `configs.general` (giải mã PHP `serialize()`, bỏ `email_acount`) → `settings.json` & `pages.json` (**gỡ sạch `<script>` PureChat**).
   - `contacts` (2.720) → lọc spam, chuẩn hóa CESU-8 dòng 1315, xuất báo cáo số liệu.
2. Viết unit test kiểm tra 100% file JSON parse pass qua Zod Schema.

### Task 2.2 – Kiến Trúc 3 Lớp (`src/features/<entity>/`)
Đủ 5 file (`schema.ts`, `repository.ts`, `mock.repo.ts`, `db.repo.ts` stub, `service.ts`) cho: `categories`, `products` (kèm `product_features`), `articles`, `pages`, `banners`, `partners`, `supports`, `settings`, `leads`. Kèm `src/lib/sanitize-html.ts` và `src/lib/i18n.ts`.

### Task 2.3 – Global Shell Đúng Nhận Diện `consoft.vn` (`src/components/layout/`)
- `<SiteTopBar />` (Logo **CIC Since 1990**, tên công ty, 2 hotline + Zalo, search, FB/YT).
- `<SiteNavBar />` (Sticky `bg-brand-navy`, dropdown 3 cấp sạch **không chồng lấp**, active cam CIC, nút **VI | EN**, mobile drawer).
- `<PartnerMarquee />` (`KHÁCH HÀNG CỦA CHÚNG TÔI`, 45 logo chạy mượt).
- `<SiteFooter />` (4 cột nền `#060F20`: Giới thiệu 5 mục, Danh mục 6 link thật, Trụ sở Hà Nội, Chi nhánh TP.HCM).
- `<HotlineDrawer />` (Tab cam `HOTLINE <<` nổi bên phải mở danh sách Bắc/Nam: SĐT / Zalo / Email).

### Task 2.4 – Dựng Đầy Đủ Storefront `T01..T09` (VI & EN)
- `T01` `/` & `/en`: Hero Slider 8 slide + `SẢN PHẨM NỔI BẬT` 3×2 (hiện đủ 6 SP ngay, bỏ WOW.js).
- `T03` `/san-pham/[category]`: Banner ngang + tiêu đề + lưới 3 cột SP (+ lọc nhanh bỏ dấu).
- `T04` `/san-pham/[category]/[slug]`: Banner + **7 Tab dính cố định** (`Tổng quan | Tính năng (+ pill scrollspy + sub-tab ảnh) | Tài liệu | Video | Cấu hình | Dùng thử | Báo giá`).
- `T05–T06` `/tin-tuc` & `/tin-tuc/[slug]`, `T07` `/gioi-thieu/[slug]`, `T08` `/lien-he` (2 bản đồ đúng địa chỉ HN + TP.HCM), `T09` `/tim-kiem`.

### Task 2.5 – 301 Redirects Động, SEO & Kiểm Duyệt Song Song Chrome DevTools MCP
- Hoàn thiện redirect map `.html` (`routes.php`), `sitemap.ts`, `robots.ts`, `hreflang`, JSON-LD.
- Mở **song song `https://consoft.vn` và `http://localhost:3030`** bằng Chrome DevTools MCP ở Desktop (`1440×900`) và Mobile (`375×812`) cho `T01`, `T03`, `T04`, `T05`, `T08`, chụp screenshot so sánh, verify 0 lỗi console, 0 ảnh vỡ.
- Chạy `npm run ci:gate` + `npm run build`, ghi kết quả vào `docs/04-task-board.md` & `docs/07-nhat-ky-lam-viec.md`.
