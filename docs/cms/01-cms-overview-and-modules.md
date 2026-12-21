# CMS 01 – Tổng Quan & Các Phân Hệ Quản Trị (`/admin`)

Giao diện CMS cố định **100% Tiếng Việt**, bảo mật Zero-Trust (`requireAdminApiAuth` trên 100% API quản trị trừ login), phân quyền RBAC `super_admin | editor | sales`.

| Route | Phân hệ | Thay thế `AdminCP` cũ | Quyền tối thiểu |
| :--- | :--- | :--- | :--- |
| `/admin` | Tổng quan & thống kê nhanh | `AdminCP/home` | `sales` |
| `/admin/leads` | Hộp thư Yêu cầu tư vấn / Báo giá | `AdminCP/contacts` | `sales` |
| `/admin/products` | Quản lý Sản phẩm + Tabs tính năng (`product_tabs`) | `AdminCP/products`, `factories` | `editor` |
| `/admin/categories` | Quản lý Danh mục phần mềm đa cấp | `AdminCP/productcategories` | `editor` |
| `/admin/articles` | Quản lý Tin tức & Đào tạo + Chuyên mục | `AdminCP/articles`, `categories` | `editor` |
| `/admin/banners` | Quản lý Slider & Banner trang trong | `AdminCP/ads`, `adsgroups` | `editor` |
| `/admin/partners` | Quản lý Đối tác / Hãng phần mềm | `AdminCP/partners` | `editor` |
| `/admin/supports` | Quản lý Chuyên viên hỗ trợ Bắc/Nam | `AdminCP/supports` | `editor` |
| `/admin/pages` | Quản lý Trang tĩnh & Menu điều hướng | `AdminCP/staticpages`, `menu` | `editor` |
| `/admin/media` | Thư viện Media (`consoft-media`) | `ckfinder` cũ | `editor` |
| `/admin/seo` | SEO & Quản lý bảng 301 Redirects `.html` | Mới | `editor` |
| `/admin/settings` | Cấu hình chung site & liên hệ | `AdminCP/configs` | `super_admin` |
| `/admin/users` & `/admin/logs` | Tài khoản RBAC & Nhật ký Audit | `AdminCP/users` | `super_admin` |
