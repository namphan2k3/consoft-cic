# 06. Đặc Tả Tổng Quan Chức Năng Storefront (`consoft-web`)

1. **Sản phẩm & Danh mục phần mềm (`docs/features/01-san-pham-va-danh-muc.md`):**
   - Cây danh mục đa cấp (CSI, PLAXIS/Bentley, ADAPT, Autodesk, CAD-CAM, BIM Tools, Solutions...).
   - Trang danh sách có tìm kiếm tiếng Việt bỏ dấu, lọc theo danh mục, sắp xếp 3 tầng.
   - Trang chi tiết sản phẩm đầy đủ các **Tab tính năng** (`product_tabs`, migrate từ `factories` 518 dòng), video YouTube nhúng, bình chọn sao (`product_votes`) và nút chuyển tới form yêu cầu báo giá/tư vấn.
2. **Tin tức & Đào tạo (`docs/features/02-tin-tuc-va-dao-tao.md`):**
   - Hub Tin tức (`/tin-tuc`, `/en/news`) và Đào tạo (`/dao-tao`, `/en/training`) với Header nền `brand-navy`.
   - Tìm kiếm tức thì, lọc chuyên mục, trang chi tiết dễ đọc (`max-w-[780px]`).
3. **Banner, Đối tác & Hỗ trợ kinh doanh (`docs/features/03-doi-tac-banner-va-ho-tro.md`):**
   - Slider trang chủ & banner trang trong đọc từ `banners`.
   - Lưới đối tác/hãng phần mềm đọc từ `partners` (45 hãng).
   - Widget hỗ trợ kinh doanh **2 miền Bắc/Nam** đọc từ `supports` (bỏ Skype/Yahoo cũ, thay bằng SĐT/Zalo/Email).
4. **Giới thiệu, Trang tĩnh & Form Liên hệ (`docs/features/04-gioi-thieu-va-lien-he.md`):**
   - Trang tĩnh động đọc từ `pages`.
   - Form Liên hệ/Báo giá (`POST /api/leads`) có Zod validation, chống spam honeypot/Turnstile và gửi email SMTP mới.
