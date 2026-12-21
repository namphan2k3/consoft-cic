# Feature 04 – Liên Hệ (HN + TP.HCM), Form Tư Vấn & Chân Trang 4 Cột

- **Nguồn dữ liệu thật:** `static_pages` (`footer` HN/HCM, `hotline`, `contact`), `configs.general`, `contacts` (2.720 → lọc spam nạp `leads`).
- **Trang Liên hệ (`/lien-he`, `/en/contact`):**
  - Banner ngang + Form liên hệ (Họ tên, SĐT, Email, Địa chỉ, Nội dung) gửi `POST /api/leads` (`leadType="contact"`).
  - **2 cột văn phòng:** Trụ sở **Hà Nội** (`VG Building, 235 Nguyễn Trãi, Khương Đình`) & **Chi nhánh TP.HCM** (`36 Nguyễn Huy Lượng, P. Bình Thạnh`).
  - **Sửa lỗi bản đồ Hà Nội:** Đổi từ địa chỉ cũ `37 Phố Lê Đại Hành` sang đúng `VG Building, 235 Nguyễn Trãi`.
- **Footer 4 cột trên nền `brand-footer` (`#060F20`):**
  1. `Giới thiệu` (5 mục từ `article_categories`, bỏ link rỗng `hinh-anh.html`).
  2. `Danh mục` (6 danh mục gốc, **sửa lỗi `href=""`** trên web cũ).
  3. `Liên hệ — Trụ sở Hà Nội` (đọc từ `siteConfig` / `settingsService`).
  4. `Chi nhánh TP.HCM` (đọc từ `siteConfig.contact.hcmBranch` / `settingsService`).
- **Bảo mật:** Gỡ bỏ hoàn toàn `<script>` PureChat ở `static_pages.id=45`, bỏ `define.php`, bỏ SMTP cũ `email_acount`, bỏ Facebook/Twitter/G+ script 2016.
