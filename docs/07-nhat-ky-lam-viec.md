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

## [2026-12-22 09:22] – Chốt Phương Án A (Tông Sáng Chuẩn `cic-web`) & Sửa Dứt Điểm Giật `PartnerMarquee`
- **Phạm vi thay đổi:**
  - **Phương án A (đã được người dùng chốt):** `site-nav-bar.tsx` (NavBar trắng viền dưới Cam CIC `2px`, chữ Navy, active Cam CIC, Mobile Drawer nền sáng), `site-top-bar.tsx` (nút search Cam CIC, icon Facebook xanh `bg-blue-600`), `hero-slider.tsx` (scrim dịu `/65 /25` + `drop-shadow-sm`), `site-footer.tsx` (Footer 4 cột `#0B1B36` viền trên Cam CIC `3px` + dải bản quyền `#060F20`), `online-support-widget.tsx` (Cam CIC nổi bật trên nền Footer tối).
  - **Sửa giật `PartnerMarquee`:** `globals.css` (`translate3d` GPU layer, `will-change: transform`, `backface-visibility: hidden`, `65s`) và `partner-marquee.tsx` (tách 2 nửa song sinh `data-marquee-half="0|1"` `gap-10 pr-10`, khung cố định `144×56px`, `loading="eager"`, `decoding="async"`).
  - Cập nhật đồng bộ `docs/05-quyet-dinh.md` (`ADR-002`), `docs/features/{02,03,07,11}*.md` và `CHANGELOG.md` (`[0.3.4]`).
- **Kết quả kiểm thử:**
  - `npm run ci:gate`: PASSED (`0` secret, `0` lỗi TS, `0` cảnh báo ESLint, **22/22 tests**).
  - `npm run build`: PASSED (23 routes, `/` `2.19 kB / 112 kB FLJS`).
  - Chrome DevTools MCP (`http://localhost:3030/` & `/san-pham/csi/sap2000`): xác nhận màu Phương án A (`navBg=rgb(255,255,255)`, `footerBg=rgb(11,27,54)`, `supportBg=rgb(234,88,12)`, `fbBg=rgb(37,99,235)`), `PartnerMarquee` `half0Width=half1Width=4784px` (`widthDiff=0px`), `52/52` ảnh loaded eager, dịch chuyển đều `73.6 px/s`, `overflowX=false`.

## [2026-12-21 16:31] – Sửa Tọa Độ `HOTLINE <<`, Chống Đè Widget & Khớp Tỷ Lệ `consoft.vn`
- **Phạm vi thay đổi:**
  - `src/components/layout/hotline-drawer.tsx`: đưa từ `top-[42%] z-40` về đúng **`bottom-[100px] right-0 z-[45] w-[56px]`** khớp `consoft.vn`, giới hạn `max-h-[calc(100vh-190px)]`, thêm tự đóng chéo qua sự kiện `cic:floating-open`.
  - `src/components/layout/online-support-widget.tsx`: thêm tự đóng chéo qua `cic:floating-open`, `z-[46]` và `max-h-[calc(100vh-80px)] overflow-y-auto` khi mở rộng.
  - `src/components/sections/hero-slider.tsx`: khớp chiều cao `md:h-[420px]`, khử lặp dòng mô tả khi trùng `title`.
  - `src/components/ui/page-banner.tsx`: banner riêng (`!showTitle`) giữ nguyên tỷ lệ `h-auto max-h-[420px] w-full` không cắt mép.
  - `src/components/layout/site-top-bar.tsx`: nới ô search `w-48 xl:w-52`, placeholder gọn `"Tìm kiếm..."` / `"Search..."`.
  - `src/components/layout/site-footer.tsx`: bổ sung dòng Website `www.cic.com.vn | www.consoft.vn` ở cột Chi nhánh TP.HCM.
  - Cập nhật `docs/features/{02,03,04,07}*.md` và `CHANGELOG.md`.
- **Kết quả kiểm thử:**
  - `npm run ci:gate`: PASSED (0 secret, 0 lỗi TS, 0 cảnh báo ESLint, **22/22 tests**).
  - `npm run build`: PASSED (23 routes compiled sạch, `/` `2.18 kB / 112 kB FLJS`).
  - Chrome DevTools MCP (`http://localhost:3030` vs `https://consoft.vn`): xác nhận `distanceFromBottom=100`, `hotlineBtn=56×55`, `heroRect.h=420`, `hotlineAutoClosed=true`, `searchPlaceholder="Tìm kiếm..."`, `hcmHasWebsite=true`, banner `/san-pham/pm-ket-cau` `ratioMatch=true`.
  - Server local đang chạy sẵn tại `http://localhost:3030/` (`NODE_OPTIONS=--max-old-space-size=512`).

## [2026-12-21 15:59] – Phân Trang Số Tròn `consoft.vn` & Thanh "Hỗ Trợ Trực Tuyến" Góc Dưới Phải
- **Phạm vi thay đổi:**
  - Tạo `src/components/ui/pagination-bar.tsx` (dãy số trang tròn `1..6` + `Đầu` / `Trước` / `Sau` / `Cuối` kèm icon `lucide-react`) và thay vào `src/components/pages/news-list-view.tsx`.
  - Tạo `src/components/layout/online-support-widget.tsx` (thay thế an toàn bằng React cho thanh PureChat góc dưới phải của `consoft.vn`: chấm trạng thái + `Hỗ trợ trực tuyến` + 3 icon `MessageSquare` / `Mail` / `PhoneCall`, khi mở ra có Hotline/Zalo/Email & form gửi vào `POST /api/leads`, hỗ trợ `Escape`, zero hardcode SĐT/email) và gắn vào `src/components/layout/storefront-shell.tsx`.
  - Cập nhật `docs/features/{02,05,07}*.md` và `CHANGELOG.md`.
- **Kết quả kiểm thử:**
  - `npm run ci:gate`: PASSED (0 secret, 0 lỗi TS, 0 cảnh báo ESLint, **22/22 tests**).
  - `npm run build`: PASSED (23 routes compiled sạch, `/` `2.16 kB / 111 kB FLJS`).
  - Chrome DevTools MCP (`http://localhost:3030` so song song với `https://consoft.vn/tin-tuc.html`):
    - `/`: thanh `Hỗ trợ trực tuyến` `269×39px` không đè `HOTLINE <<` (`overlaps=false`), khung mở sắc nét đủ Hotline/Zalo/Email/form.
    - `/tin-tuc` & `/tin-tuc?page=2`: phân trang số tròn `border-radius: 9999px` khớp `consoft.vn` (`1..6 Sau Cuối` và `Đầu Trước 1..6 Sau Cuối`).
  - *Ghi chú vận hành:* lần chạy `next start` đầu bị OOM đột xuất do virtual memory Windows chặt; đã khởi động lại ổn định với `NODE_OPTIONS=--max-old-space-size=512` tại `http://localhost:3030`.

## [2026-12-21 15:45] – Triển Khai Trọn Bộ Hiệu Ứng UI Hiện Đại Theo Từng Trang & Lightbox
- **Phạm vi thay đổi:**
  - Tạo module doc `docs/features/11-he-thong-hieu-ung-va-chuyen-dong-ui.md` đối chiếu 7 hiệu ứng từ `consoft.vn` cũ; đồng bộ `docs/00`, `docs/features/02..05,07`, `CHANGELOG.md`.
  - `src/app/globals.css`: thêm keyframes GPU thuần (`cic-ken-burns`, `cic-hero-fade-up`, `cic-phone-ring`, `cic-slide-in-right`, `cic-fade-in`) & `.marquee-mask` (tự tắt khi `prefers-reduced-motion: reduce`).
  - Global Shell: `site-top-bar.tsx` (rung chuông nhẹ `PhoneCall`), `site-nav-bar.tsx` (dropdown 3 cấp trượt mượt, mobile drawer fade), `hotline-drawer.tsx` (trượt phải `240ms`), `partner-marquee.tsx` (fade mờ 2 mép + logo hover scale).
  - Trang chủ & Danh mục/Tin tức/Tìm kiếm: `hero-slider.tsx` (Ken Burns `5.5s` + text fade-up + vuốt cảm ứng mobile `>= 45px`), card hover lift `-translate-y-1` + zoom ảnh `1.04` (bỏ hẳn `WOW.js zoomIn 3s`).
  - Chi tiết SP 7 Tab: `product-detail-tabs.tsx` (gạch chân cam + fade khi đổi tab), `product-features-panel.tsx` (sub-tab fade + **Lightbox phóng to ảnh kỹ thuật** qua `createPortal(..., document.body)`, `z-[100]`, đóng bằng `Escape`/click nền tối).
- **Lỗi phát hiện & đã sửa qua MCP:** Lightbox lần đầu bị kẹt stacking context dưới NavBar do `animation-fill-mode: both` có `transform` trên wrapper tab → sửa bằng `createPortal` + bỏ `both` ở `.animate-fade-in`.
- **Kết quả kiểm thử:**
  - `npm run ci:gate` (22/22 tests), `npm run typecheck`, `npm run lint` (`0` cảnh báo), `npm run build` (23 routes, `/` `2.15 kB / 110 kB FLJS`): PASSED.
  - Chrome DevTools MCP (`http://localhost:3030`): xác nhận đủ `cic-ken-burns`, `cic-hero-fade-up`, `cic-phone-ring`, `cic-slide-in-right`, `.marquee-mask`, Lightbox `parentTag=BODY` `zIndex=100` phủ trọn màn hình & đóng sạch bằng `Escape`.
  - Server local `http://localhost:3030` đang chạy sẵn cho người dùng kiểm tra.

## [2026-12-21 15:27] – Phase 3: PostgreSQL Cô Lập `consoft_web`, 10/10 `db.repo.ts`, ETL Scripts & Parity Tests
- **Phạm vi thay đổi:**
  - Cài đặt `pg` & `@types/pg`; viết trọn bộ **6 SQL Migrations** `supabase/migrations/0001..0006*.sql` cô lập 100% trong `consoft_web` (16 bảng, FK, index, trigger `set_updated_at`, RLS tương thích cả PostgreSQL 18 thuần lẫn Supabase Cloud).
  - Tạo Dual DB Adapter `src/lib/db-client.ts` (**ADR-009**), cập nhật `src/lib/env.ts` & `src/lib/repo-factory.ts`; tách module 3 lớp `src/features/redirects/` và chuyển `src/app/[...legacy]/page.tsx` sang `findRedirectDestination()` (xóa import `loadMockJson` ở lớp UI).
  - Hoàn thiện thực thi thật cho **10/10 `db.repo.ts`** (`categories`, `products` + `product_features`, `articles` + `article_categories`, `pages`, `banners`, `partners`, `supports`, `settings`, `leads`, `redirects`).
  - Gia cố `POST /api/leads` (`src/lib/rate-limit.ts` 8 req/10m/IP, `src/lib/lead-notifications.ts` Turnstile + structured log non-blocking) và nâng cấp `/uploads/[...path]` dual-mode (`src/lib/media-storage.ts` hỗ trợ redirect 302 lên `consoft-media`).
  - Tạo 4 script CLI: `db-migrate.mjs`, `db-seed-legacy.mjs`, `media-audit-and-sync.mjs`, `db-verify-parity.mjs` + thêm 5 npm scripts trong `package.json`.
  - Tạo 3 module doc riêng: `docs/features/08..10*.md`; cập nhật `docs/{00,02,04,05,11}.md`, `supabase/migrations/0000_readme.md`, `CHANGELOG.md`.
- **Kết quả kiểm thử:**
  - `npm run db:migrate -- --dry-run`: tìm thấy đủ **6** migrations cho schema `consoft_web`.
  - `npm run db:seed:legacy -- --dry-run`: `categories=67`, `products=284` (1 draft `lumion` → `NULL`), `product_features=476` (lọc **42** orphan), `article_categories=6`, `articles=398`, `pages=3`, `banners=19`, `partners=45`, `supports=7`, `site_settings=1`, `leads=2509`, `redirects=677`.
  - `npm run media:audit`: **3.784** refs nội bộ (bỏ qua **708** URL vendor ngoài), **3.758** file sẵn có (**779,76 MB**), bỏ qua **22** bộ cài lớn, chỉ thiếu **4** file cũ.
  - `npm run ci:gate`: PASSED (0 secret, 0 lỗi TS, 0 cảnh báo ESLint, **3/3 test files, 22/22 tests** gồm `phase3-db-layer.test.ts`).
  - `npm run build`: PASSED (23 routes compiled sạch, `/` 1.91 kB / 109 kB FLJS).
- **Việc tiếp theo:** Điền `DATABASE_URL` (PostgreSQL 18) hoặc `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` vào `.env.local` để chạy `db:migrate`, `db:seed:legacy`, `db:verify:parity` và chuyển sang `DATA_SOURCE=db`; sau đó triển khai **Phase 4** (CMS `/admin` Zero-Trust).

## [2026-12-21 15:10] – Đồng Bộ Hệ Thống Icon Thương Hiệu, Quốc Kỳ & Hành Động Theo `consoft.vn`
- **Phạm vi thay đổi:**
  - Tạo `src/components/ui/brand-icons.tsx` (5 SVG sắc nét: `VietnamFlagIcon`, `UkFlagIcon`, `ZaloIcon`, `FacebookIcon`, `YoutubeIcon`).
  - Global Shell: `site-top-bar.tsx` (`PhoneCall`, `ZaloIcon` thay chữ `"Zalo"`, `FacebookIcon`/`YoutubeIcon` brand đặc); `site-nav-bar.tsx` (cờ VN/UK thay chữ `"VI"`/`"EN"`, icon `Home`/`Newspaper`/`PhoneCall` trong Mobile Drawer); `hotline-drawer.tsx` (`PhoneCall`, `ChevronsRight` khớp `fa-angle-double-right`, `ZaloIcon` & `Phone` & `Mail` ở từng sales); `site-footer.tsx` (`ChevronRight`, `MapPin`, `Phone`, `Printer`, `Mail`, `Globe`).
  - Sections/UI/Pages: `hero-slider.tsx` (`ArrowRight`), `product-detail-tabs.tsx` (7 icon tab + `ExternalLink`), `contact-offices-section.tsx` (`Building2`, `MapPin`, `Phone`, `Printer`, `Mail`), `lead-form.tsx` (`Loader2`/`Download`/`Send` thay `"..."`), `news-detail-view.tsx` (`ArrowLeft` thay `←`, `Calendar`), `news-list-view.tsx` (`ArrowRight`, `ChevronLeft`/`ChevronRight`), `products-hub-view.tsx` (`ArrowRight`), `not-found.tsx` & `error.tsx` (`Home`, `Phone`, `RefreshCw`).
  - Cập nhật đồng bộ `docs/features/02..07*.md` và `CHANGELOG.md`.
- **Kết quả kiểm thử:**
  - `npm run ci:gate`: PASSED (0 secret, 0 lỗi TS, 0 cảnh báo ESLint, **18/18 tests**).
  - `npm run build`: PASSED (23 routes compiled, `/` 1.91 kB / 109 kB FLJS).
  - Chrome DevTools MCP Visual Audit (`/` Desktop & Mobile, `HotlineDrawer`, Footer, `/san-pham/csi/sap2000`, `/lien-he`): `overflowX=false`, NavBar 1 hàng, 7 tab SP 1 hàng, cờ VN/UK & icon Zalo/FB/YT hiển thị sắc nét đúng vị trí web cũ.
- **Việc tiếp theo:** Triển khai **Phase 3** (`consoft_web` PostgreSQL migrations, ETL Production & `DATA_SOURCE=db`).

## [2026-12-21 15:00] – Phase 2B (Task 2.3–2.5): Storefront `consoft.vn` Song Ngữ VI/EN, 7-Tab Detail & MCP Audit
- **Phạm vi thay đổi:**
  - Xây dựng Global Shell đúng nhận diện `consoft.vn` (`SiteTopBar`, `SiteNavBar` dropdown 3 cấp sạch, `PartnerMarquee`, `SiteFooter` 4 cột HN+TP.HCM, `HotlineDrawer` Bắc/Nam) cùng màu CIC (`#EA580C` / `#0B1B36` / `#060F20`) và logo **CIC Since 1990**.
  - Xây dựng đầy đủ Storefront VI/EN (`T01..T09`): Trang chủ (Hero Slider 8 slide + 6/6 SP nổi bật hiện ngay), Hub SP, Danh mục (lọc bỏ dấu), Chi tiết SP **7 Tab Sticky** (`Tổng quan | Tính năng (+ 12 pill scrollspy + sub-tab ảnh) | Tài liệu | Video | Cấu hình | Dùng thử | Báo giá`), Tin tức (373 bài), Giới thiệu (5 mục Footer), Liên hệ (2 bản đồ đúng địa chỉ HN `VG Building` & HCM), Tìm kiếm toàn site.
  - Tối ưu `next.config.mjs` (17 static redirect gốc + 1 worker build nhẹ RAM) và thêm `src/app/[...legacy]/page.tsx` xử lý O(1) cho 677+ URL `.html` di sản; thêm `robots.ts`, `sitemap.ts`.
  - Tạo đầy đủ **6 file module doc riêng**: `docs/features/02..07*.md`, đồng bộ `docs/00`, `04`, `11`.
- **Kết quả kiểm thử:**
  - `npm run ci:gate`: PASSED (175 file = 0 secret, 0 lỗi TS, 0 cảnh báo ESLint, **18/18 tests**).
  - `npm run build`: PASSED (23 routes compiled sạch, `/` 1.83 kB / 108 kB FLJS).
  - Redirect verification: `/cis.html`, `/plaxis.html`, `/csi/sap2000.html`, `/pm-ket-cau.html`, `/tin-tuc.html`, `/lien-he.html` đều `308` đúng đích; `/robots.txt` & `/sitemap.xml` trả `200`.
  - Chrome DevTools MCP Visual Audit (so sánh song song với `https://consoft.vn`): đạt trên `/`, `/en`, `/san-pham/pm-ket-cau`, `/san-pham/csi/sap2000`, `/tin-tuc`, `/lien-he`, mobile `overflowX=false`.
- **Việc tiếp theo:** Triển khai **Phase 3** (PostgreSQL cô lập schema `consoft_web`, SQL Migrations `0001..0006`, ETL Production + đồng bộ media lên `consoft-media`, hoàn thiện `db.repo.ts`).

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
