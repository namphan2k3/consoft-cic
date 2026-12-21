# Feature 04 – Giới Thiệu, Trang Tĩnh & Form Liên Hệ

- **Nguồn dữ liệu di sản:** `static_pages` (3), `configs` (3), `contacts` (2.720 → lọc spam nạp `leads`).
- **Nghiệp vụ chính:**
  - Trang tĩnh động (`/gioi-thieu/[slug]`, `/en/about/[slug]`): Tuyển dụng, Dịch vụ bảo trì, Chính sách bảo mật... **Bắt buộc gỡ bỏ `<script>` PureChat** nhúng sẵn trong `static_pages.id=45`.
  - Trang Liên hệ (`/lien-he`, `/en/contact`): Thông tin pháp nhân CIC từ `siteConfig` / `settingsService`, bản đồ VG Building, danh sách chuyên viên Bắc/Nam.
  - Form yêu cầu tư vấn/báo giá:
    - Phase 2 (`mock`): Validate Zod, hiển thị xem trước và tùy chọn tải file tóm tắt `.txt`.
    - Phase 3 (`db`): `POST /api/leads` chống spam honeypot/Turnstile/rate-limit, lưu `consoft_web.leads` và gửi email SMTP mới.
