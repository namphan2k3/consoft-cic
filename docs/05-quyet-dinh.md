# 05. Hồ Sơ Quyết Định Kiến Trúc (ADRs)

## ADR-001: Tách Dự Án Mới Tại `D:\Workspace\consoft-web`
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:** Tạo dự án mới hoàn toàn tại `D:\Workspace\consoft-web`. Giữ nguyên `D:\Workspace\consoft` ở chế độ chỉ đọc làm kho đối chiếu và nguồn ETL. File bộ cài `.exe`/`.zip` lớn (~1,07 GB) tạm để nguyên tại kho di sản, không đưa vào Git.

## ADR-002: Nhận Diện Màu Sắc Theo `cic-web` (Phương Án A – Sáng Thoáng) & Logo CIC Since 1990
- **Ngày:** 2026-12-21 (cập nhật 2026-12-22) · **Trạng thái:** Đã chốt
- **Quyết định:** Không sử dụng tông màu cũ của `consoft.vn`. Áp dụng bộ token từ `D:\Workspace\CIC\old_page\cic-web\src\shared\tokens\colors.ts`: Cam CIC `#EA580C` (`brand-primary`), Navy `#0B1B36` (`brand-navy`), Footer đáy `#060F20`, kết hợp bố cục sắc cạnh (`rounded-none`) và font cục bộ `Noto Sans` chuẩn hóa từ `ALTUS_Website`. Dùng logo mới **CIC Since 1990** (`public/assets/cic-logo-since-1990.png`).
- **Tỷ lệ sáng/tối đã chốt (Phương án A):** NavBar **nền trắng + chữ Navy + viền dưới Cam CIC `2px`** (mục active Cam CIC, Mobile Drawer nền sáng), nút kính lúp tìm kiếm Cam CIC, icon Facebook xanh `bg-blue-600`, Hero scrim dịu `from-brand-navy/65 via-brand-navy/25`, Footer 4 cột **`#0B1B36`** (viền trên Cam CIC `3px`) + thanh bản quyền `#060F20`, thanh `Hỗ trợ trực tuyến` góc dưới phải **Cam CIC** để nổi bật trên nền Footer tối.

## ADR-003: Cơ Sở Dữ Liệu PostgreSQL Cô Lập `consoft_web`
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:** Toàn bộ bảng, enum, function, trigger, RLS đặt trong schema riêng `consoft_web` trên PostgreSQL / Supabase. Media tối ưu lưu tại bucket `consoft-media`. Tuyệt đối không đụng `public.*`, `auth.*` hay `altus_web.*`.

## ADR-004: Hợp Nhất Song Ngữ VN/EN (`1 row = 1 entity`) & Loại Bỏ Tính Năng Cũ Không Dùng
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:**
  - Giữ đầy đủ song ngữ **VN (`/`) + EN (`/en`)** từ các cột `vn_*` / `en_*` thật của di sản; tuyệt đối không tạo bảng `*_en`.
  - Ngưng hỗ trợ và không migrate: `orders`, `order_item`, `product_images`, `weblinks`, `counters`, `user_online`, `login`, `exhibitors`, `galleries`, `gallery_groups`, `artists`, `promotion`, `comments`, `language`.
  - Không migrate mật khẩu/tài khoản từ bảng `users` cũ và loại bỏ `configs.key='email_acount'` (thông tin SMTP cũ).

## ADR-005: Kiến Trúc 3 Lớp Bất Biến & Giới Hạn Kích Thước File
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:** Mọi truy xuất dữ liệu đi qua `UI → service.ts → repository.ts → mock.repo.ts | db.repo.ts` chọn tại `src/lib/repo-factory.ts`. Mọi file `.ts/.tsx` trong `src/**` bị chặn cứng `<= 450` dòng qua `tests/unit/governance.test.ts`.

## ADR-006: Bảo Toàn SEO Bằng 301 Redirects & Làm Sạch HTML Di Sản
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:** Ánh xạ 301 toàn bộ URL `.html` sống từ 2017 sang route App Router sạch. Mọi HTML CKEditor cũ (đặc biệt `<script>` PureChat ở `static_pages` id=45) phải qua sanitizer trước khi render hoặc lưu DB.

## ADR-007: Kế Thừa Nhận Diện Cấu Trúc `consoft.vn` & Kiểm Duyệt Đối Chiếu Chrome DevTools MCP
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:** Mục tiêu chuyển đổi là nâng cấp tech stack + đổi logo **CIC Since 1990** + đổi tông màu theo `cic-web` (`#EA580C` / `#0B1B36`), **giữ nguyên bố cục nhận diện đặc trưng** để khách hàng nhận ra ngay website `consoft.vn` (Header 2 tầng, menu dính 3 cấp, Hero slider 8 slide, lưới SP nổi bật 3×2, chi tiết SP **7 tab** kèm scrollspy & sub-tab ảnh, marquee Khách hàng, Footer 4 cột HN+HCM, Drawer `HOTLINE <<` bên phải). Sửa dứt điểm các lỗi cũ đã phát hiện (WOW.js ẩn row 2, menu đè chữ, map Lê Đại Hành sai, link `hinh-anh.html` rỗng, duplicate insert ở `download()`, PureChat script, XSS/CAPTCHA cũ). Mọi mẫu trang bắt buộc so sánh song song với `https://consoft.vn` qua Chrome DevTools MCP.

## ADR-008: Proxy Media Di Sản Chỉ Đọc (`/uploads/[...path]`) & Cached FS Mock Loader
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:** Trong Phase 2 (`DATA_SOURCE=mock`), ảnh/PDF cũ `/uploads/**` được phục vụ chỉ đọc từ `${LEGACY_DATA_ROOT}/httpdocs/uploads` qua Route Handler `src/app/uploads/[...path]/route.ts` (có chặn traversal và file thực thi) thay vì nhân bản 2,3 GB vào `public/`. Các `mock.repo.ts` dùng `src/lib/mock-loader.ts` (`fs.readFileSync` + cache bộ nhớ) để tránh làm phình Webpack bundle.

## ADR-009: Dual DB Adapter (`pg` / `@supabase/supabase-js`) & Module 3 Lớp `redirects`
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:**
  - Xây dựng `src/lib/db-client.ts` cung cấp giao diện `DbAdapter` thống nhất hỗ trợ cả `DATABASE_URL` (PostgreSQL thuần qua `pg` `Pool`) lẫn `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (`.schema('consoft_web')`), kèm kiểm tra regex identifier chống SQL injection và `setDbAdapterForTest()` phục vụ unit/parity test không cần DB sống.
  - Tách hoàn toàn quy tắc redirect `.html` di sản thành module 3 lớp `src/features/redirects/` (`DATA_SOURCE_REDIRECTS`) để `src/app/[...legacy]/page.tsx` không còn import trực tiếp `loadMockJson`.
  - Mọi script vận hành DB (`db:migrate`, `db:seed:legacy`, `db:verify:parity`, `media:audit`, `media:sync`) bắt buộc cô lập trong `consoft_web` và hỗ trợ `--dry-run` an toàn trước khi nạp thật.

## ADR-010: CMS Full-Page Editor cho Form Dài & Sidebar Dark Scrollbar
- **Ngày:** 2026-12-23 · **Trạng thái:** Đã chốt
- **Quyết định:**
  - Mọi biểu mẫu dài, có `RichTextEditor`, song ngữ VI/EN, hộp SEO hoặc danh sách con lồng nhau (Danh mục, Sản phẩm, Tính năng SP, Tin tức, Trang tĩnh, Cài đặt chung) bắt buộc triển khai dưới dạng **trang riêng 2 cột (`xl:grid-cols-[minmax(0,1fr)_320px]`)** dùng chung `<AdminEditorHeader>`, không nhét vào modal.
  - Chỉ dùng **Modal gọn (`max-w-lg`/`max-w-xl`)** cho các biểu mẫu ≤ 6 trường đơn giản không có `RichTextEditor`/SEO (Leads, Chuyên mục, Banner, Đối tác, Hỗ trợ, Redirect, Tài khoản, `AdminConfirmDialog`).
  - Sidebar CMS nền navy bắt buộc dùng thanh cuộn tối mảnh `.cic-sidebar-scroll` (`5px`), active bằng vạch cam trái `3px` + nền sáng nhẹ trên navy, nhãn ngắn không cắt chữ `...`, và gom các mục chưa ra mắt vào 1 mục đóng/mở gọn mặc định đóng.
