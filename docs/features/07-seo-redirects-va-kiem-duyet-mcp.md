# Module Doc – SEO, 301/308 Redirects & Kết Quả Kiểm Duyệt Chrome DevTools MCP

## 1. Kiến Trúc SEO & Legacy Redirects
- `src/app/robots.ts` & `src/app/sitemap.ts` sinh tự động cho cả VI và EN (HTTP `200`, chặn `/admin`, `/api/`, `/tim-kiem`, `/en/search`).
- `next.config.mjs`: giữ 17 rule static redirect gốc (nhẹ RAM build).
- `src/app/[...legacy]/page.tsx`: catch-all O(1) `Map` lookup cho **677+ URL `.html` di sản** từ `src/mocks/data/redirects.json` (tránh phình bộ nhớ build Webpack).
- Toàn bộ route VI/EN xuất `metadata`/`generateMetadata` có `alternates.canonical` và `alternates.languages` (`vi`, `en`).
- Trang Chi tiết Sản phẩm xuất JSON-LD `SoftwareApplication`.

## 2. Kết Quả Kiểm Chứng Redirect Thực Tế (`http://localhost:3030`)
| URL cũ | HTTP | Đích mới |
| :--- | :---: | :--- |
| `/cis.html` | `308` | `/san-pham/csi` |
| `/plaxis.html` | `308` | `/san-pham/plaxis` |
| `/csi/sap2000.html` | `308` | `/san-pham/csi/sap2000` |
| `/pm-ket-cau.html` | `308` | `/san-pham/pm-ket-cau` |
| `/tin-tuc.html` | `308` | `/tin-tuc` |
| `/lien-he.html` | `308` | `/lien-he` |
| `/robots.txt` | `200` | OK |
| `/sitemap.xml` | `200` | OK |

## 3. Kết Quả Kiểm Duyệt Song Song Chrome DevTools MCP (`https://consoft.vn` vs `http://localhost:3030`)
| Trang | Viewport | Kết quả đối chiếu & kiểm chứng |
| :--- | :--- | :--- |
| `/` (Trang chủ VI) | `1440×900` | **Đạt:** Giữ đúng nhận diện `consoft.vn` (Header 2 tầng, logo **CIC Since 1990**, nav `#0B1B36` + active `#EA580C`, Hero Slider 8 slide, **6/6 SP nổi bật hiển thị ngay — đã sửa lỗi WOW.js ẩn hàng 2**, marquee 45 khách hàng, Footer 4 cột HN+TP.HCM `#060F20`, Drawer `HOTLINE <<`). `overflowX=false`. |
| `/` (Trang chủ Mobile) | `~502×812` | **Đạt:** `overflowX=false`, thẻ xếp 1 cột sắc nét, drawer menu mobile & cờ VI/EN rõ ràng. |
| `/en` (Trang chủ EN) | `1440×900` | **Đạt:** Đầy đủ tiếng Anh (`NEWS`, `STRUCTURAL SOFT`, `BENTLEY`, `CAD-CAM`, `BIM TOOLS`, `SOLUTIONS`, `OTHER PRODUCTS`, `CONTACT`, `FEATURED PRODUCTS`). |
| `/san-pham/pm-ket-cau` | `1440×900` | **Đạt:** Banner CIC gốc + **27 sản phẩm** + ô lọc nhanh bỏ dấu tiếng Việt + active cam CIC trên navbar. |
| `/san-pham/csi/sap2000` | `1440×900` | **Đạt:** Title sạch dấu backtick; đủ **7 Tab Sticky** (`Tổng quan \| Tính năng \| Tài liệu \| Video \| Cấu hình \| Dùng thử \| Báo giá`); tab `Tính năng` có đủ **12 section + 12 pill sticky scrollspy** + sub-tab ảnh. *(Lưu ý nhỏ: 1 URL ảnh cũ ngoài domain `csiamerica.com/.../wind.jpg` trong HTML gốc không còn tồn tại trên server CSI.)* |
| `/tin-tuc` | `1440×900` | **Đạt:** Banner ngang + **373 bài viết** xếp lưới 3 cột sạch đẹp + phân trang. |
| `/lien-he` | `1440×900` | **Đạt:** Form liên hệ + 2 cột văn phòng **Hà Nội (`VG Building, 235 Nguyễn Trãi`)** & **TP.HCM (`36 Nguyễn Huy Lượng`)** kèm 2 bản đồ đúng địa chỉ (đã sửa lỗi map `37 Lê Đại Hành`). |

## 4. Ghi Chú Tinh Chỉnh Sau Audit
- Có thể đổi `loading="eager"` cho logo đầu tiên của `PartnerMarquee` và iframe Google Maps trên `/lien-he` nếu muốn chụp fullPage hiện ngay tức thì (hiện đang tối ưu hiệu năng bằng `loading="lazy"` mặc định).
