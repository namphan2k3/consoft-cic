# 05. Hồ Sơ Quyết Định Kiến Trúc (ADRs)

## ADR-001: Tách Dự Án Mới Tại `D:\Workspace\consoft-web`
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:** Tạo dự án mới hoàn toàn tại `D:\Workspace\consoft-web`. Giữ nguyên `D:\Workspace\consoft` ở chế độ chỉ đọc làm kho đối chiếu và nguồn ETL. File bộ cài `.exe`/`.zip` lớn (~1,07 GB) tạm để nguyên tại kho di sản, không đưa vào Git.

## ADR-002: Nhận Diện Màu Sắc Theo `cic-web` & Logo CIC Since 1990
- **Ngày:** 2026-12-21 · **Trạng thái:** Đã chốt
- **Quyết định:** Không sử dụng tông màu cũ của `consoft.vn`. Áp dụng bộ token từ `D:\Workspace\CIC\old_page\cic-web\src\shared\tokens\colors.ts`: Cam CIC `#EA580C` (`brand-primary`), Navy đậm `#0B1B36` (`brand-navy`), Footer `#060F20`, kết hợp bố cục sắc cạnh (`rounded-none`) và font cục bộ `Noto Sans` chuẩn hóa từ `ALTUS_Website`. Dùng logo mới **CIC Since 1990** (`public/assets/cic-logo-since-1990.png`).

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
