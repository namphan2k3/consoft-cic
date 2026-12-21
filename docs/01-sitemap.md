# 01. Sitemap Song Ngữ (VI / EN) & Bản Đồ 301 Redirects `.html` Cũ

## 1. Kiến trúc Route Next.js 14 App Router
Mặc định tiếng Việt tại gốc `/`, tiếng Anh tại tiền tố `/en/...` (`1 row = 1 entity`).

| Mã | Route Tiếng Việt | Route Tiếng Anh | Header Variant | Chức năng chính |
| :--- | :--- | :--- | :--- | :--- |
| T01 | `/` | `/en` | `transparent` | Trang chủ: Hero slider, nhóm phần mềm nổi bật, tin tức, đối tác |
| T02 | `/san-pham` | `/en/products` | `transparent` | Hub danh mục phần mềm (CSI, PLAXIS, ADAPT, Autodesk, CAD-CAM, BIM Tools...) |
| T03 | `/san-pham/[category]` | `/en/products/[category]` | `transparent` | Danh sách sản phẩm theo danh mục đa cấp + lọc/tìm kiếm bỏ dấu |
| T04 | `/san-pham/[category]/[slug]` | `/en/products/[category]/[slug]` | `light` | Chi tiết sản phẩm + các Tab tính năng (`product_tabs` từ bảng `factories`) + vote + báo giá |
| T05 | `/tin-tuc` | `/en/news` | `navy` | Hub Tin tức & hoạt động (tìm kiếm live, phân trang) |
| T06 | `/tin-tuc/[slug]` | `/en/news/[slug]` | `light` | Chi tiết bài viết (`max-w-[780px]`, liên kết SP liên quan) |
| T07 | `/dao-tao` | `/en/training` | `navy` | Dịch vụ & Đào tạo (lọc từ danh mục/bài viết đào tạo) |
| T08 | `/gioi-thieu/[slug]` | `/en/about/[slug]` | `light` | Trang tĩnh (tuyển dụng, bảo trì, chính sách...) |
| T09 | `/lien-he` | `/en/contact` | `light` | Thông tin VG Building, bản đồ, Hotline Bắc/Nam, Form yêu cầu tư vấn |
| T10 | `/tim-kiem` | `/en/search` | `light` | Tìm kiếm toàn site (sản phẩm + bài viết) |

## 2. Bản Đồ 301 Redirects Từ `routes.php` Di Sản (`consoft.vn`)
Nguồn kiểm toán: `D:\Workspace\consoft\httpdocs\system\application\config\routes.php`.

| Route cũ (`.html`) | Đích mới | Trạng thái cấu hình |
| :--- | :--- | :--- |
| `/index.html`, `/vn/index.html` | `/` | Đã cấu hình trong `next.config.mjs` |
| `/en/index.html` | `/en` | Đã cấu hình trong `next.config.mjs` |
| `/tin-tuc.html`, `/tin-tuc/page/:num.html` | `/tin-tuc` | Phần gốc đã có; phân trang ở Phase 2 |
| `/tin-tuc/:slug.html`, `/article-detail/:slug.html`, `/:cat/at-:slug.html` | `/tin-tuc/:slug` | Phase 2 (middleware/redirects) |
| `/lien-he.html` | `/lien-he` | Đã cấu hình trong `next.config.mjs` |
| `/contact.html` | `/en/contact` | Đã cấu hình trong `next.config.mjs` |
| `/dao-tao.html`, `/dao-tao/:slug.html` | `/dao-tao`, `/dao-tao/:slug` | Phần gốc đã có; slug ở Phase 2 |
| `/tim-kiem.html` | `/tim-kiem` | Đã cấu hình trong `next.config.mjs` |
| `/cis.html`, `/csi.html` | `/san-pham/csi` | Đã cấu hình trong `next.config.mjs` |
| `/plaxis.html` | `/san-pham/plaxis` | Đã cấu hình trong `next.config.mjs` |
| `/adapt.html` | `/san-pham/adapt` | Đã cấu hình trong `next.config.mjs` |
| `/autodesk.html` | `/san-pham/autodesk` | Đã cấu hình trong `next.config.mjs` |
| `/cad-cam.html` | `/san-pham/cad-cam` | Đã cấu hình trong `next.config.mjs` |
| `/san-pham-khac.html` | `/san-pham/sp-khac` | Đã cấu hình trong `next.config.mjs` |
| `/tuyen-dung.html` | `/gioi-thieu/tuyen-dung` | Đã cấu hình trong `next.config.mjs` |
| `/dich-vu-bao-tri.html` | `/dich-vu/bao-tri` | Đã cấu hình trong `next.config.mjs` |
| `/bang-gia.html` | `/lien-he` | Đã cấu hình trong `next.config.mjs` |
| `/san-pham/:cat.html` | `/san-pham/:cat` | Phase 2 (Dynamic slug lookup) |
| `/:cat/:slug.html` | `/san-pham/:cat/:slug` | Phase 2 (Dynamic DB lookup qua bảng `redirects`) |
| `/:slug.html` | Lookup `product_categories` / `pages` | Phase 2/3 (bảng `consoft_web.redirects`) |

### Các route di sản ngừng hỗ trợ (trả 410 hoặc redirect về `/`)
- `/shopping-*.html`, `/dat-hang.html`, `/gio-hang.html`, `/order.html` (giỏ hàng cũ `orders` có 0 đơn).
- `/exhibition.html`, `/hinh-anh.html`, `/video.html`, `/y-kien-khach-hang.html`, `/dang-nhap.html`, `/dang-ky.html` (tính năng cũ đã chốt bỏ).
- `/admincp`, `/AdminCP` → chuyển hướng về `/admin` (hệ thống CMS Zero-Trust mới).
