# 01. Sitemap Song Ngữ (VI / EN) & Bản Đồ 301 Redirects `.html` Cũ

## 1. Điều Hướng Chính Thực Tế Trên `consoft.vn` (Đã kiểm chứng bằng Chrome DevTools MCP)
Menu ngang chính **KHÔNG** đọc từ bảng `menu` cũ mà đọc động từ `product_categories` (`status = 1 AND pid = 0`):
- Icon Trang chủ (`/`)
- `Tin tức` (`/tin-tuc`)
- `PM Kết cấu` (`/pm-ket-cau` → **5** nhóm/mục con)
- `Bentley` (`/bentley` → **13** nhóm con)
- `CAD-CAM` (`/cad-cam` → **9** nhóm con)
- `BIM Tools` (`/bim-tools` → **9** nhóm con)
- `Solutions` (`/solutions` → **9** nhóm con)
- `SP khác` (`/sp-khac` → **10** nhóm con)
- `Liên hệ` (`/lien-he`)
- Bộ chuyển ngôn ngữ **VI | EN**

### Mục `Giới thiệu` ở Footer (từ `categories` `pid = 0 AND id <> 1`)
- `gioi-thieu`, `co-cau-to-chuc`, `nang-luc-kinh-nghiem`, `cac-thanh-tuu-dat-duoc`, `cac-hoat-dong-cua-cong-ty`
- *(Bỏ link `hinh-anh.html` vì thực tế đang trả trang trắng 0 ảnh!)*

## 2. Kiến Trúc Route Next.js 14 App Router
Mặc định tiếng Việt tại gốc `/`, tiếng Anh tại tiền tố `/en/...` (`1 row = 1 entity`).

| Mã | Route Tiếng Việt | Route Tiếng Anh | Ghi chú nhận diện |
| :--- | :--- | :--- | :--- |
| T01 | `/` | `/en` | Hero Slider 8 slide + Sản phẩm nổi bật 3×2 + Khách hàng marquee |
| T02 | `/san-pham` | `/en/products` | Hub toàn bộ danh mục phần mềm |
| T03 | `/san-pham/[category]` | `/en/products/[category]` | Banner danh mục + tiêu đề + lưới 3 cột sản phẩm (`avatar` + `name - dacdiem`) |
| T04 | `/san-pham/[category]/[slug]` | `/en/products/[category]/[slug]` | Banner SP + **7 Tab dính cố định**: Tổng quan, Tính năng (+ pill mục lục & sub-tab), Tài liệu, Video, Cấu hình, Dùng thử, Báo giá |
| T05 | `/tin-tuc` | `/en/news` | Banner Tin tức + lưới 3 cột bài viết (ảnh + tiêu đề + tóm tắt 200 ký tự) + phân trang |
| T06 | `/tin-tuc/[slug]` | `/en/news/[slug]` | Chi tiết bài viết (`max-w-[780px]`, HTML sanitize) |
| T07 | `/gioi-thieu/[slug]` | `/en/about/[slug]` | 5 mục Giới thiệu từ Footer + trang tĩnh |
| T08 | `/lien-he` | `/en/contact` | Form liên hệ + 2 cột địa chỉ **Hà Nội (`VG Building, 235 Nguyễn Trãi`)** & **TP.HCM (`36 Nguyễn Huy Lượng`)** + 2 bản đồ đúng địa chỉ |
| T09 | `/tim-kiem` | `/en/search` | Tìm kiếm toàn site (sản phẩm + bài viết, bỏ dấu tiếng Việt) |

## 3. Bản Đồ 301 Redirects Từ `routes.php` Di Sản (`consoft.vn`)
| Route cũ (`.html`) | Đích mới | Trạng thái |
| :--- | :--- | :--- |
| `/index.html`, `/vn/index.html` | `/` | Đã có trong `next.config.mjs` |
| `/en/index.html` | `/en` | Đã có trong `next.config.mjs` |
| `/tin-tuc.html`, `/tin-tuc/page/:num.html` | `/tin-tuc` | Đã có gốc; phân trang ở Phase 2 |
| `/tin-tuc/:slug.html`, `/article-detail/:slug.html`, `/:cat/at-:slug.html` | `/tin-tuc/:slug` | Phase 2 |
| `/lien-he.html` / `/contact.html` | `/lien-he` / `/en/contact` | Đã có trong `next.config.mjs` |
| `/tim-kiem.html` | `/tim-kiem` | Đã có trong `next.config.mjs` |
| `/pm-ket-cau.html`, `/bentley.html`, `/cad-cam.html`, `/bim-tools.html`, `/solutions.html`, `/sp-khac.html` | `/san-pham/:slug` | Phase 2 (Dynamic category lookup) |
| `/cis.html`, `/csi.html`, `/plaxis.html`, `/adapt.html`, `/autodesk.html`, `/san-pham-khac.html` | `/san-pham/:slug` | Đã có trong `next.config.mjs` |
| `/:cat/:slug.html` (vd `/csi/sap2000.html`) | `/san-pham/:cat/:slug` | Phase 2/3 (bảng `redirects` + dynamic lookup) |
| `/:cat/gt-:slug.html`, `/:slug-c:id.html` | `/gioi-thieu/:slug` | Phase 2 |
| `/admincp`, `/AdminCP` | `/admin` | Phase 4 |

### Route di sản ngưng hỗ trợ (bỏ hẳn)
- `/shopping-*.html`, `/dat-hang.html`, `/gio-hang.html`, `/order.html` (giỏ hàng cũ `orders` = 0).
- `/hinh-anh.html` (thực tế đang trả trang trắng), `/exhibition.html`, `/video.html`, `/y-kien-khach-hang.html`, `/dang-nhap.html`, `/dang-ky.html`.
- `/dao-tao.html` (đã bị comment khỏi header thực tế của `consoft.vn`!).
