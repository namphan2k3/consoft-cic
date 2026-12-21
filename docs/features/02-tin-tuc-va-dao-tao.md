# Feature 02 – Tin Tức & Đào Tạo

- **Nguồn dữ liệu di sản:** `articles` (398), `categories` (6).
- **Nghiệp vụ chính:**
  - Hub Tin tức (`/tin-tuc`, `/en/news`) và Dịch vụ – Đào tạo (`/dao-tao`, `/en/training`) sử dụng Header nền đặc `brand-navy` (`#0B1B36`).
  - Thanh chuyên mục, tìm kiếm tức thì bỏ dấu, phân trang rõ ràng.
  - Trang đọc chi tiết (`max-w-[780px]`, cỡ chữ dễ đọc), hiển thị ảnh đại diện, sapo, nội dung HTML đã sanitize, bài viết liên quan và CTA tư vấn.
  - Hỗ trợ 301 Redirect từ `/tin-tuc.html`, `/dao-tao.html`, `/tin-tuc/:slug.html`, `/article-detail/:slug.html`.
