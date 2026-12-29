# Changelog – `consoft-web` (CIC)

Mọi thay đổi quan trọng của dự án được ghi nhận theo chuẩn Keep a Changelog.

## [Unreleased]
### Fixed & Added
- **Đóng gói sẵn toàn bộ `3.758` tệp ảnh/PDF (`public/uploads/`) lên Git cho DevOps:**
  - Sao chép đủ **3.758 tệp media đang tham chiếu (`779,76 MB`, tối đa `8,45 MB/tệp`)** vào `public/uploads/` (giữ nguyên loại trừ `22` bộ cài `.exe/.zip/.rar` nặng và `public/uploads/cms/`), giúp máy DevOps hiển thị đầy đủ ảnh/PDF ngay sau `git clone`.
  - Cập nhật `scripts/secret-scan.mjs` (`maxBuffer: 16 MB`, `.bmp`), `scripts/media-audit-and-sync.mjs` (fallback sang `public/uploads/`), `README.md`, `docs/11-nhat-ky-update-production.md` và bổ sung **Phương án A (`pg_dump --schema=consoft_web`)** trong `docs/12-huong-dan-devops-cutover-production.md`.
- **Hardening build cho DevOps (`force-dynamic` & README Runbook):**
  - Đặt `export const dynamic = "force-dynamic";` cho 7 route truy vấn DB (`/`, `/en`, `/lien-he`, `/en/contact`, `/san-pham`, `/en/products`, `/sitemap.xml`) và gọi thêm `revalidatePath("/sitemap.xml")` trong `src/lib/revalidate-storefront.ts` để `next build` / Docker build không cần DB sống và sitemap luôn cập nhật tức thì.
  - Thêm mục **Triển khai Production (DevOps)** trong `README.md` trỏ tới `docs/12-huong-dan-devops-cutover-production.md` và cập nhật `docs/11-nhat-ky-update-production.md`.
- **Bổ sung liên kết bấm được ở Footer & Văn phòng liên hệ:**
  - Chuyển `www.cic.com.vn` (`https://www.cic.com.vn`, mở tab mới) và `www.consoft.vn` (về trang chủ theo ngôn ngữ hiện tại), số điện thoại bàn HN/HCM (`tel:`), hotline động theo `/admin/settings` và `consoft.vn` ở chân trang thành thẻ liên kết bấm được trong `src/components/layout/site-footer.tsx` và `src/components/sections/contact-offices-section.tsx`.
- **Đồng bộ tiêu đề tab trình duyệt (`<title>`) với web cũ:**
  - Chuyển trang chủ (`/` & `/en`) sang `generateMetadata()` đọc động `seoTitle` / `seoTitleEn` từ **Cài đặt chung** (`/admin/settings`) với `absoluteTitle: true` (bỏ đuôi thừa `| CIC Consoft`).
  - Chuyển trang Liên hệ (`/lien-he` & `/en/contact`) sang `generateMetadata()` đọc động `seo.title` từ trang tĩnh `contact`.
  - Bổ sung `normalizeSeoTitle()` (dọn ký tự ẩn `\u200B`) và `formatDocumentTitle()` trong `src/lib/seo-metadata.ts`: giữ hậu tố `| CIC Consoft` trên các trang con nhưng tự động tránh lặp khi tiêu đề đã chứa `CIC` hoặc `Consoft`; cập nhật `src/config/site.ts` và fallback `src/app/layout.tsx` bỏ IN HOA toàn bộ tên công ty và bỏ dấu chấm cuối slogan.
  - Mở rộng `tests/unit/phase4j-seo-and-richtext.test.ts` và cập nhật `docs/08-security-and-seo-roadmap.md`.
- **Hiệu ứng xuất hiện nhẹ cho website công khai (`ScrollReveal`, `.animate-page-enter`):**
  - Thêm `src/lib/motion.ts` (`computeStaggerDelay`), `src/components/ui/scroll-reveal.tsx` (`IntersectionObserver`, `once: true`, mặc định SSR `opacity: 1` an toàn LCP/SEO, tôn trọng `prefers-reduced-motion`) và keyframes GPU trong `src/app/globals.css`.
  - Áp dụng cho lưới Sản phẩm nổi bật, Hub Danh mục, Danh mục sản phẩm (tắt khi đang tìm kiếm trực tiếp), Sản phẩm/Bài viết liên quan, Danh sách Tin tức, Chi tiết Tin tức, Giới thiệu, Trang tĩnh và Liên hệ (giữ nguyên Hero, `PageBanner` và không áp dụng trong `/admin/**`).
  - Thêm `tests/unit/scroll-reveal.test.ts` và cập nhật `docs/features/11-he-thong-hieu-ung-va-chuyen-dong-ui.md`.
- **Hoàn thiện SEO & nâng cấp `RichTextEditor`:**
  - Bổ sung `src/lib/seo-metadata.ts` (Open Graph, Twitter Card, `keywords`, JSON-LD `Organization`/`WebSite`/`SoftwareApplication`/`Article`/`BreadcrumbList`), cập nhật toàn bộ trang VI/EN và mở rộng `sitemap.ts` (1.352 URL đủ bản tiếng Anh, Giới thiệu, trang tĩnh tùy biến kèm `lastmod`).
  - Nâng cấp `RichTextEditor`: nút **Nhúng** hợp nhất chấp nhận link hoặc mã `<iframe>` từ đúng **3 nguồn (YouTube, Google Maps, Facebook)** kèm chọn tỷ lệ (`16:9`, `4:3`, `480px`), hỗ trợ **màu chữ (bảng màu nhanh), tô sáng nền chữ (`<mark>`), chỉ số trên/dưới (`x²`/`x₂`), sửa lỗi `<strong>` đè màu**, **đầy đủ kiểu danh sách** (`•/◦/▪`, `1/a/A/i/I` + số bắt đầu + tăng/giảm thụt lề).
  - Đồng bộ chính sách CSP `frame-src` (`next.config.mjs`), sanitizer (`sanitize-html.ts`), tài liệu `docs/08` và mục `10.6` trong `docs/cms/07`.
- **Siết chặt phân quyền CMS & Hướng dẫn vai trò (`/admin/users`):**
  - Bổ sung đối chiếu phiên trực tiếp với DB (`resolveLiveAdminSession`) trong `src/lib/admin-auth.ts`: khóa/xóa tài khoản hoặc đổi vai trò có hiệu lực ngay lập tức trên cookie đang hoạt động (trả `401` kèm xóa cookie chết).
  - Bổ sung `requireServerAdminRole()` + `<AdminAccessDenied />` trên toàn bộ **18 trang `editor`** và đồng bộ **3 trang `super_admin`** trước khi truy vấn dữ liệu; thêm test tự động trong `tests/unit/governance.test.ts`.
  - Bổ sung khung **Phạm vi quyền của từng vai trò** (3 thẻ + bảng chi tiết 15 dòng) trên `/admin/users` và xem trước quyền động `RoleSelectionPreview` trong `UserFormModal` (100% tiếng Việt dễ hiểu).
  - Thêm `tests/unit/phase4i-rbac-hardening.test.ts` và ghi nhận kiểm thử MCP tại `docs/cms/07-doi-chieu-cms-cu-va-kiem-thu-toan-dien.md` (mục 10.5).

## [0.6.0] - 2026-12-23
### Added
- **Wave 4D CMS – Hoàn thiện trọn bộ 14/14 màn hình quản trị:**
  - **Thư viện ảnh (`/admin/media`, `POST /api/upload`):** tải tệp kiểm tra magic bytes (JPG/PNG/WebP/GIF/PDF <= 5 MB, cấm SVG/thực thi), dual-mode Supabase Storage / local fallback `public/uploads/cms/`, tích hợp `AdminMediaLibraryModal` vào `AdminImageField`.
  - **SEO & Chuyển hướng link (`/admin/seo`):** CRUD + Atomic Partial PATCH, chống vòng lặp/trùng đường dẫn, cập nhật `[...legacy]/page.tsx` động để quy tắc mới chạy sống tức thì.
  - **Cài đặt chung (`/admin/settings`, `super_admin`):** cấu hình song ngữ công ty, hotline, mạng xã hội, chi nhánh HN/HCM và SEO mặc định.
  - **Tài khoản quản trị (`/admin/users`, `super_admin`):** phân quyền 3 vai trò, đổi mật khẩu `scrypt`, chốt cấm tự khóa/hạ quyền/xóa và bảo vệ `super_admin` cuối cùng.
  - **Lịch sử thao tác (`/admin/logs`, `super_admin`):** 100% nhãn tiếng Việt, lọc theo hành động/phân hệ và xuất CSV.
- Thêm tài liệu `docs/cms/06-wave-4d-thu-vien-anh-seo-cai-dat-va-phan-quyen.md` và unit test `tests/unit/phase4d-system-and-media.test.ts`.

## [0.5.0] - 2026-12-23
### Added
- **Wave 4C CMS (`/admin/articles`, `/admin/pages`, `/admin/banners`, `/admin/partners`, `/admin/supports`):** hoàn thiện 5 phân hệ nội dung & tiếp thị đúng chuẩn **ADR-010** (trang riêng 2 cột cho Bài viết & Trang tĩnh; modal gọn cho Chuyên mục, Banner, Đối tác, Hỗ trợ).
- Thêm 12 API routes `/api/admin/{articles,article-categories,pages,banners,partners,supports}/**`, Atomic Partial PATCH, bảo vệ chuyên mục gốc `"1"` và 3 trang lõi (`footer`, `hotline`, `contact`), tự chuẩn hóa `phoneHref`/`zalo`.
- Thêm route công khai `/trang/[slug]` và `/en/pages/[slug]`, kết nối nội dung trang `contact` vào `ContactView`.
- Sửa sắp xếp tin tức storefront (`listNews`, `getRelatedNews`, `searchArticles`) theo `publishedAt` mới nhất lên đầu và chấp nhận mọi chuyên mục có `isNewsRoot = true`.
- Thêm tài liệu `docs/cms/05-wave-4c-tin-tuc-trang-tinh-va-marketing.md` và unit test `tests/unit/phase4c-content-marketing-crud.test.ts`.

## [0.4.2] - 2026-12-23
### Changed
- **CMS UX Polish:** Làm mới menu sidebar (`w-[264px]`, thanh cuộn tối mảnh `.cic-sidebar-scroll` thay thanh cuộn trắng Windows, active viền cam trái `3px` dịu mắt, rút gọn nhãn không bị `...`, gom các mục chưa ra mắt vào 1 mục đóng/mở gọn mặc định đóng).
- **Chuyển form dài từ Modal sang Trang riêng 2 cột:** bổ sung `AdminEditorHeader` dùng chung; refactor Danh mục (`/admin/categories/new`, `/admin/categories/[id]`), Sản phẩm (`/admin/products/new`, `/admin/products/[id]`) và Các mục tính năng (`/admin/products/[id]/features`) thành trang riêng thoáng rộng, bỏ hoàn toàn 3 file modal cũ.
- Bổ sung quy chuẩn Full-Page Editor vs Modal gọn tại `docs/cms/03-quy-chuan-ux-ngon-ngu-va-component-dung-chung.md`, `docs/cms/01-cms-overview-and-modules.md`, `docs/cms/04-wave-4b-danh-muc-va-san-pham.md` và **ADR-010**.

## [0.4.1] - 2026-12-23
### Added
- **Wave 4B CMS (`/admin/categories`, `/admin/products`):** quản lý cây danh mục đa cấp, sản phẩm 4 tab (`Thông tin chung`, `Mô tả & Cấu hình` với 2 trình soạn thảo TipTap độc lập, `Tài liệu & Video` kèm preview, `Tìm kiếm Google`), hộp thoại quản lý **Các mục tính năng** kèm ảnh minh họa phụ (`subTabs`).
- **Nâng cấp `RichTextEditor` (TipTap v2):** tách `rich-text-toolbar.tsx`, đồng bộ song ngữ VI/EN (kể cả chế độ `Mã HTML`), thanh thao tác bảng đầy đủ (thêm/xóa hàng/cột, gộp/tách ô, hàng tiêu đề), đường kẻ ngang, căn đều, xóa định dạng, chế độ toàn màn hình, đếm từ/ký tự và kiểm tra an toàn link/ảnh/YouTube.
- Thêm 6 API routes `/api/admin/categories/**` & `/api/admin/products/**`, Atomic Partial PATCH bảo toàn dữ liệu giàu/song ngữ và unit test `tests/unit/phase4b-catalog-crud.test.ts`.

## [0.4.0] - 2026-12-23
### Added
- **Wave 4A CMS (`/admin/login`, `/admin`, `/admin/leads`):** xác thực Zero-Trust (`scrypt` + HMAC-SHA256 + RBAC), `admin_users`, `audit_logs`, CLI `admin:create-user`, TipTap v2 `RichTextEditor`, và bộ component/helper dùng chung (`admin-labels.ts`, `slug.ts`, `csv.ts`, `revalidate-storefront.ts`, `AdminPageHeader`, `AdminModal`, `AdminStatusToggle`, `AdminBilingualTabs`, `AdminImageField`, `AdminOrderInput`).

## [0.3.4] - 2026-12-22
### Changed
- Chốt **Phương án A** (cập nhật `ADR-002`): giảm mảng tối nặng bằng NavBar trắng viền cam `2px`, Mobile Drawer nền sáng, Hero scrim dịu `/65 /25`, Footer 4 cột `#0B1B36` kèm dải bản quyền `#060F20`, thanh `Hỗ trợ trực tuyến` Cam CIC, nút search Cam CIC và icon Facebook xanh `bg-blue-600`.

### Fixed
- Sửa dứt điểm lỗi giật/nhảy khung ở `PartnerMarquee`: tách 2 nửa song sinh độc lập (`widthDiff = 0px`), cố định khung `144×56px` + `loading="eager"`, ép GPU layer bằng `translate3d` + `will-change: transform` (`65s`).

## [0.3.3] - 2026-12-21
### Fixed
- Đưa `HOTLINE <<` về đúng tọa độ `bottom-[100px] right-0` (`w-[56px]`, `z-[45]`) khớp `consoft.vn`, không còn che nội dung giữa trang hay mũi tên Hero; thêm cơ chế tự đóng chéo (`cic:floating-open`) giữa `HOTLINE <<` và thanh `Hỗ trợ trực tuyến`.
- Khớp chiều cao Hero Slider `420px` và khử lặp tiêu đề/mô tả trên slide.
- Giữ nguyên tỷ lệ ảnh ở `PageBanner` khi hiển thị banner riêng của danh mục/sản phẩm (`1920×500` không bị cắt mép).
- Nới ô tìm kiếm TopBar (`w-48 xl:w-52`) + placeholder gọn `"Tìm kiếm..."`; bổ sung dòng Website cột Chi nhánh TP.HCM ở Footer.

## [0.3.2] - 2026-12-21
### Added
- `src/components/ui/pagination-bar.tsx`: phân trang số **tròn** (`1` `2` `3` `4` `5` `6` + `Đầu` / `Trước` / `Sau` / `Cuối`) khớp nhận diện `https://consoft.vn/tin-tuc.html`.
- `src/components/layout/online-support-widget.tsx`: thanh **`Hỗ trợ trực tuyến`** cố định góc dưới phải kèm 3 icon nhanh (`Chat` / `Email` / `Phone`), mở form gửi trực tiếp vào `POST /api/leads` + kênh Hotline/Zalo/Email — thay thế an toàn cho PureChat `<script>` cũ (không đè `HOTLINE <<`).

## [0.3.1] - 2026-12-21
### Added
- Triển khai trọn bộ hệ thống hiệu ứng CSS GPU thuần theo từng trang (tài liệu tại `docs/features/11-he-thong-hieu-ung-va-chuyen-dong-ui.md`):
  - **Global Shell:** icon điện thoại rung chuông nhẹ (`cic-phone-ring`), dropdown 3 cấp trượt mượt, drawer `HOTLINE <<` trượt phải (`cic-slide-in-right`), marquee mờ 2 mép (`.marquee-mask`).
  - **Trang chủ:** Hero Slider Ken Burns (`cic-ken-burns` `5.5s`) + tiêu đề/CTA fade-up (`cic-hero-fade-up`) + hỗ trợ vuốt cảm ứng mobile (`>= 45px`).
  - **Chi tiết SP 7 Tab:** gạch chân cam active, chuyển tab/sub-tab fade mượt, **Lightbox phóng to ảnh kỹ thuật** qua `createPortal(..., document.body)` (`z-[100]`, đóng bằng `Escape`).
  - **Hub / Danh mục / Tin tức / Tìm kiếm:** card hover nhấc nhẹ `-translate-y-1` + ảnh zoom `1.04`, mũi tên CTA trượt theo hướng đọc.

### Fixed
- Sửa lỗi stacking context của Lightbox bị che dưới sticky NavBar bằng `createPortal` và bỏ `animation-fill-mode: both` ở `.animate-fade-in` (phát hiện & kiểm chứng lại qua Chrome DevTools MCP).

## [0.3.0] - 2026-12-21
### Added
- **Phase 3 – Isolated PostgreSQL `consoft_web`, DB Repositories & ETL Tooling:**
  - Trọn bộ **6 SQL Migrations** idempotent `supabase/migrations/0001..0006*.sql` (16 bảng trong schema `consoft_web`, khóa ngoại, index, trigger `set_updated_at`, RLS role-safe tương thích cả PostgreSQL 18 lẫn Supabase Cloud).
  - Dual DB Adapter `src/lib/db-client.ts` (**ADR-009**) hỗ trợ `pg` `Pool` (`DATABASE_URL`) và `@supabase/supabase-js` (`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`), kèm `setDbAdapterForTest()`.
  - Hoàn thiện thực thi thật cho **10/10 `db.repo.ts`** và tách mới module 3 lớp `src/features/redirects/` (`DATA_SOURCE_REDIRECTS`) khỏi `src/app/[...legacy]/page.tsx`.
  - Gia cố `POST /api/leads` (`src/lib/rate-limit.ts` 8 req/10m/IP, `src/lib/lead-notifications.ts` Turnstile + structured log non-blocking) và nâng cấp `/uploads/[...path]` dual-mode (`src/lib/media-storage.ts`).
  - 4 script CLI (`db:migrate`, `db:seed:legacy`, `db:verify:parity`, `media:audit` / `media:sync`) và kiểm thử parity `tests/unit/phase3-db-layer.test.ts` (**22/22 tests passed**).
  - 3 tài liệu module mới: `docs/features/08..10*.md`, cập nhật `docs/{00,02,04,05,07,11}.md`.

## [0.2.1] - 2026-12-21
### Changed
- Đồng bộ toàn bộ hệ thống icon theo `consoft.vn` (ưu tiên icon thay chữ ở mọi vị trí web cũ dùng icon):
  - Thêm `src/components/ui/brand-icons.tsx` (`VietnamFlagIcon`, `UkFlagIcon`, `ZaloIcon`, `FacebookIcon`, `YoutubeIcon`).
  - Thay chữ `VI`/`EN` trên thanh điều hướng bằng cờ VN/UK; thay chữ `Zalo` ở TopBar & `HotlineDrawer` bằng icon Zalo xanh; dùng icon brand đặc cho Facebook/YouTube và `PhoneCall`/`ChevronsRight`.
  - Bổ sung icon `lucide-react` đồng nhất cho Footer, 7 tab chi tiết SP, nút CTA Hero/News/Products, form liên hệ (`Send`/`Download`/`Loader2`), văn phòng HN/HCM, Mobile Drawer và trang `404`/`error`.
- Cập nhật `docs/features/02..07*.md`, `docs/07-nhat-ky-lam-viec.md` và xác nhận trực quan bằng Chrome DevTools MCP (`overflowX=false`, 1 hàng nav & 7 tab).

## [0.2.0] - 2026-12-21
### Added
- **Phase 2A – ETL, Media Proxy & 3-Layer Feature Modules:**
  - Script `scripts/etl-legacy-to-mock.py` (chỉ đọc `D:\Workspace\consoft\db\consoft_db.sql`, giải mã PHP `unserialize()` chính xác theo byte, sanitize HTML, lọc bỏ 211 spam `contacts`, loại bỏ `<script>` PureChat và secrets) sinh 12 file JSON sạch (43,99 MB UTF-8) trong `src/mocks/data/`.
  - Proxy media chỉ đọc `src/app/uploads/[...path]/route.ts` (**ADR-008**) bảo vệ chống path traversal và chặn đuôi file thực thi; endpoint `POST /api/leads` (Zod + honeypot).
  - Đủ 5 file kiến trúc 3 lớp (`schema`, `repository`, `mock.repo`, `db.repo`, `service`) cho 9 thực thể (`categories`, `products`, `articles`, `pages`, `banners`, `partners`, `supports`, `settings`, `leads`) cùng helper `src/lib/{sanitize-html,i18n,mock-loader}.ts` và unit test `tests/unit/etl-and-services.test.ts` (18/18 tests).
- **Phase 2B – Bilingual Storefront (`VI`/`EN`), 7-Tab Detail, Redirects & MCP Visual Audit:**
  - Global Shell chuẩn nhận diện `consoft.vn` với bộ màu CIC (`#EA580C` / `#0B1B36` / `#060F20`) và logo **CIC Since 1990**: `SiteTopBar`, `SiteNavBar` (dropdown 3 cấp sạch, đổi ngôn ngữ giữ route, mobile drawer), `PartnerMarquee`, `SiteFooter` (4 cột HN + TP.HCM), `HotlineDrawer` (Bắc/Nam), `PageBanner`, `SafeHtml`, `LeadForm`.
  - Đầy đủ 23 routes song ngữ VI (`/`) & EN (`/en`) theo ma trận `T01..T09`: Trang chủ (Hero Slider 8 slide + 6/6 SP nổi bật hiển thị ngay), Hub SP, Danh mục (lọc bỏ dấu), Chi tiết SP 7 Tab sticky (`Tổng quan | Tính năng` với 12 pill scrollspy & sub-tabs ảnh `| Tài liệu | Video | Cấu hình | Dùng thử | Báo giá` + JSON-LD `SoftwareApplication`), Tin tức (373 bài), Giới thiệu (5 mục Footer), Liên hệ (2 bản đồ sửa đúng địa chỉ HN `VG Building, 235 Nguyễn Trãi` & HCM `36 Nguyễn Huy Lượng`), Tìm kiếm toàn site.
  - SEO & Legacy Redirects: `src/app/robots.ts`, `src/app/sitemap.ts`, 17 static 301/308 redirects trong `next.config.mjs` (kèm `workerThreads: false, cpus: 1`) và catch-all O(1) `src/app/[...legacy]/page.tsx` cho 677+ URL `.html` di sản.
  - Bộ 7 tài liệu module riêng biệt `docs/features/01..07*.md` và kết quả đối chiếu song song với `https://consoft.vn` bằng Chrome DevTools MCP (Desktop/Mobile `overflowX=false`).

### Removed
- Gỡ bỏ 4 file stub tài liệu Phase 1 cũ (`01-san-pham-va-danh-muc.md`, `02-tin-tuc-va-dao-tao.md`, `03-doi-tac-banner-va-ho-tro.md`, `04-gioi-thieu-va-lien-he.md`), thay thế hoàn toàn bằng `docs/features/01..07*.md`.

### Fixed
- Khắc phục 10 lỗi thực tế từ `consoft.vn` cũ (6/6 SP nổi bật không bị ẩn bởi WOW.js, dropdown 3 cấp không chồng lấn, form dùng thử không trùng `addData()`/sửa lỗi `type="sublit"`, sửa bản đồ HN `37 Lê Đại Hành` → `VG Building, 235 Nguyễn Trãi`, link danh mục footer không rỗng, lọc bỏ `<script>` PureChat và dấu backtick ở tiêu đề SEO SAP2000, gỡ hardcoded email/SMTP).
- Tối ưu `next.config.mjs` và chuyển 677+ redirect `.html` sang runtime `Map` catch-all để tránh tràn bộ nhớ khi `next build`.

## [0.1.0] - 2026-12-21
### Added
- **Phase 0 – Legacy Audit & ADRs:** Kiểm toán toàn bộ 32 bảng MySQL di sản (`consoft_db.sql`) và routes CodeIgniter (`routes.php`); chốt bảng chuyển đổi về 15 bảng PostgreSQL trong schema cô lập `consoft_web` (`docs/02-data-model.md`) và danh mục 301 Redirects SEO (`docs/01-sitemap.md`).
- **Phase 1 – Foundation & Governance:** Khởi tạo dự án Next.js 14.2 + React 18 + TypeScript `strict` + Tailwind CSS tại `D:\Workspace\consoft-web`.
- Áp dụng bộ màu thương hiệu CIC (`#EA580C` / `#0B1B36` từ `cic-web`), font cục bộ `Noto Sans` và logo mới **CIC Since 1990**.
- Thiết lập trọn bộ Hiến pháp `AGENTS.md`, `.agent/rules/01..05.md`, `.agent/workflows/*`, `docs/00..08`, `docs/11`, `docs/cms/01..03`, `docs/features/01..04`, `docs/templates/ui-templates-matrix.md` và kế hoạch chi tiết Phase 2.
- Xây dựng cổng kiểm soát tự động `npm run ci:gate` (`scripts/secret-scan.mjs` + `typecheck` + `lint --max-warnings=0` + `tests/unit/governance.test.ts`).
