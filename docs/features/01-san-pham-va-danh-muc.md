# Feature 01 – Sản Phẩm & Danh Mục Phần Mềm

- **Nguồn dữ liệu di sản:** `product_categories` (67), `products` (284), `factories` (518 → `product_tabs`), `categories_factory` (80), `product_vote` (17).
- **Nghiệp vụ chính:**
  - Cây danh mục đa cấp `parentId` (lọc bỏ/đánh dấu nháp các danh mục test như `test`, `ABC` sau khi xác nhận với người dùng).
  - Bộ lọc kết hợp thời gian thực: tìm kiếm tiếng Việt bỏ dấu, chọn danh mục con, sắp xếp 3 tầng (`sortOrder`, `updatedAt`, `createdAt`).
  - Trang chi tiết sản phẩm (`/san-pham/[category]/[slug]` & `/en/products/[category]/[slug]`):
    - Hiển thị thông tin tổng quan, mã phần mềm, video YouTube nhúng, nút **Yêu cầu báo giá / tư vấn** tự truyền `?interest=<slug>`.
    - Các tab chi tiết/tính năng lấy từ `product_tabs` (`factories`), render qua sanitizer an toàn `.legacy-html-content`.
    - Đánh giá sản phẩm (1–5 sao) không cần đăng nhập (giới hạn tần suất).
  - Song ngữ đầy đủ VN / EN từ `vn_*` & `en_*`.
