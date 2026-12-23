# CMS 01 – Tổng Quan & Các Phân Hệ Quản Trị (`/admin`)

Giao diện CMS cố định **100% Tiếng Việt tự nhiên (hạn chế từ kỹ thuật)**, đủ chức năng như `AdminCP` cũ nhưng gọn nhẹ và dễ dùng hơn. Quy chuẩn chi tiết xem tại `docs/cms/03-quy-chuan-ux-ngon-ngu-va-component-dung-chung.md`.

| Route | Tên hiển thị trên CMS | Kiểu form | Thay thế `AdminCP` cũ | Vai trò tối thiểu |
| :--- | :--- | :--- | :--- | :--- |
| `/admin` | Tổng quan | Trang dashboard | `AdminCP/home` | Kinh doanh |
| `/admin/leads` | Yêu cầu khách hàng | Modal gọn | `AdminCP/contacts` | Kinh doanh |
| `/admin/categories` | Danh mục phần mềm | Trang riêng (`/new`, `/[id]`) | `AdminCP/productcategories` | Biên tập viên |
| `/admin/products` | Sản phẩm & Tính năng | Trang riêng (`/new`, `/[id]`, `/[id]/features`) | `AdminCP/products`, `factories` | Biên tập viên |
| `/admin/articles` | Tin tức | Trang riêng (bài viết) / Modal gọn (chuyên mục) | `AdminCP/articles`, `categories` | Biên tập viên |
| `/admin/pages` | Trang tĩnh | Trang riêng (`/[id]`) | `AdminCP/staticpages` | Biên tập viên |
| `/admin/banners` | Banner & Slide | Modal gọn | `AdminCP/ads`, `adsgroups` | Biên tập viên |
| `/admin/partners` | Khách hàng & Đối tác | Modal gọn | `AdminCP/partners` | Biên tập viên |
| `/admin/supports` | Nhân viên hỗ trợ | Modal gọn | `AdminCP/supports` | Biên tập viên |
| `/admin/media` | Thư viện ảnh | Trang lưới ảnh | `ckfinder` cũ | Biên tập viên |
| `/admin/seo` | SEO & Chuyển hướng | Modal gọn | Mới | Biên tập viên |
| `/admin/settings` | Cài đặt chung | Trang riêng | `AdminCP/configs` | Quản trị viên |
| `/admin/users` & `/admin/logs` | Tài khoản quản trị & Lịch sử thao tác | Modal gọn (tài khoản) | `AdminCP/users` | Quản trị viên |
| *(Thanh tiêu đề mọi trang)* | Tự đổi mật khẩu cá nhân | Modal gọn | `AdminCP/users/changePass` | Kinh doanh |

> Xem báo cáo đối chiếu 1-1 với `AdminCP` cũ, đánh giá hiệu quả vận hành và kết quả kiểm thử MCP edge-case toàn diện tại [`docs/cms/07-doi-chieu-cms-cu-va-kiem-thu-toan-dien.md`](07-doi-chieu-cms-cu-va-kiem-thu-toan-dien.md).
