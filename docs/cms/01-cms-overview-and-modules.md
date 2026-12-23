# CMS 01 – Tổng Quan & Các Phân Hệ Quản Trị (`/admin`)

Giao diện CMS cố định **100% Tiếng Việt tự nhiên (hạn chế từ kỹ thuật)**, đủ chức năng như `AdminCP` cũ nhưng gọn nhẹ và dễ dùng hơn. Quy chuẩn chi tiết xem tại `docs/cms/03-quy-chuan-ux-ngon-ngu-va-component-dung-chung.md`.

| Route | Tên hiển thị trên CMS | Thay thế `AdminCP` cũ | Vai trò tối thiểu |
| :--- | :--- | :--- | :--- |
| `/admin` | Tổng quan | `AdminCP/home` | Kinh doanh |
| `/admin/leads` | Yêu cầu khách hàng | `AdminCP/contacts` | Kinh doanh |
| `/admin/products` | Sản phẩm & Tính năng | `AdminCP/products`, `factories` | Biên tập viên |
| `/admin/categories` | Danh mục phần mềm | `AdminCP/productcategories` | Biên tập viên |
| `/admin/articles` | Tin tức & Chuyên mục | `AdminCP/articles`, `categories` | Biên tập viên |
| `/admin/banners` | Banner & Slide trang chủ | `AdminCP/ads`, `adsgroups` | Biên tập viên |
| `/admin/partners` | Khách hàng & Đối tác | `AdminCP/partners` | Biên tập viên |
| `/admin/supports` | Nhân viên hỗ trợ | `AdminCP/supports` | Biên tập viên |
| `/admin/pages` | Trang tĩnh | `AdminCP/staticpages` | Biên tập viên |
| `/admin/media` | Thư viện ảnh | `ckfinder` cũ | Biên tập viên |
| `/admin/seo` | SEO & Chuyển hướng link | Mới | Biên tập viên |
| `/admin/settings` | Cài đặt chung | `AdminCP/configs` | Quản trị viên |
| `/admin/users` & `/admin/logs` | Tài khoản quản trị & Lịch sử thao tác | `AdminCP/users` | Quản trị viên |
