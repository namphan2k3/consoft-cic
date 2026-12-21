# Feature 02 – Tin Tức & Bài Viết Giới Thiệu

- **Nguồn dữ liệu thật:** `articles` (398), `categories` (6).
- **Hub Tin tức (`/tin-tuc`, `/en/news`):** Giữ cấu trúc Banner ngang + tiêu đề + **lưới 3 cột** (ảnh + tiêu đề + tóm tắt 200 ký tự) + phân trang sạch. Bổ sung tìm kiếm bỏ dấu.
- **Trang chi tiết bài viết (`/tin-tuc/[slug]`):** Khung đọc `max-w-[780px]`, HTML sanitize, bài viết liên quan.
- **5 mục Giới thiệu ở Footer (`categories.id <> 1`):** `gioi-thieu`, `co-cau-to-chuc`, `nang-luc-kinh-nghiem`, `cac-thanh-tuu-dat-duoc`, `cac-hoat-dong-cua-cong-ty` → render tại `/gioi-thieu/[slug]`.
- *Ghi chú:* `/dao-tao.html` đã bị ẩn trên header thực tế và `/hinh-anh.html` trả trang trắng — không đặt lên điều hướng chính.
