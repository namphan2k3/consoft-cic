# Feature 01 – Sản Phẩm, Danh Mục Đa Cấp & Trang Chi Tiết 7 Tab

- **Nguồn dữ liệu thật:** `product_categories` (67 → menu chính 3 cấp), `products` (284), `factories` (518 → **tính năng + sub-tab ảnh**).
- **Trang chủ (`SẢN PHẨM NỔI BẬT`):** 6 SP có `home = 1` xếp lưới **3×2**, hiện `avatar` + `name - dacdiem`. Sửa lỗi WOW.js ẩn hàng 2.
- **Trang Danh mục (`/san-pham/[category]`):** Banner ngang (`category.avatar` fallback `inner_banner`), tiêu đề, lưới 3 cột sản phẩm (gồm cả danh mục con). Thêm tìm kiếm/lọc bỏ dấu gọn gàng.
- **Trang Chi tiết Sản phẩm (`/san-pham/[category]/[slug]`) — BẮT BUỘC giữ đủ 7 Tab dính cố định:**
  1. **Tổng quan (`#details`):** Nội dung `descriptionHtml` (sanitized).
  2. **Tính năng (`#feature`):** Danh sách mục từ `product_features` (`factories`), thanh pill mục lục con sticky + scrollspy, mỗi mục có nội dung HTML + **sub-tab ảnh/chú thích** (`subTabsJson` từ `unserialize(factories.properties)`).
  3. **Tài liệu (`#compare`):** Danh sách PDF/ảnh từ `products.documentsJson` (`properties.vn_files`/`en_files`).
  4. **Video (`#watch`):** Nhúng YouTube responsive từ `videoEmbedHtml` (`linkyoutube`).
  5. **Cấu hình (`#config`):** Yêu cầu hệ thống từ `systemConfigHtml` (`vn_feature`/`en_feature`).
  6. **Dùng thử (`#try`):** Form đăng ký bản dùng thử → `POST /api/leads` (`leadType="trial"`), sửa lỗi insert trùng 2 lần.
  7. **Báo giá (`#pricing`):** Form yêu cầu báo giá → `POST /api/leads` (`leadType="pricing"`), sửa lỗi typo `type="sublit"`.
- *Loại bỏ:* template `products_by_categories.php` (Lioa cũ), giỏ hàng `shopping.php`, `vote.php` ghi file tĩnh.
