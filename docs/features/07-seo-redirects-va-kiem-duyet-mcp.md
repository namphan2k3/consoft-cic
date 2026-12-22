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

## 4. Cập Nhật & Kiểm Duyệt Đồng Bộ Icon Theo `consoft.vn` (2026-12-21)
- Tạo `src/components/ui/brand-icons.tsx` (`VietnamFlagIcon`, `UkFlagIcon`, `ZaloIcon`, `FacebookIcon`, `YoutubeIcon`).
- Kiểm tra trực quan bằng Chrome DevTools MCP (`http://localhost:3030`):
  - `/` Desktop (`1442×732`, `overflowX=false`): TopBar hiện icon `PhoneCall`, **icon Zalo xanh không chữ**, `Facebook`/`YouTube` brand đặc; NavBar 1 hàng (`height=52px`, `top=73`), **cờ VN/UK** thay chữ `VI`/`EN`; nút `Xem chi tiết` có `ArrowRight`; `HotlineDrawer` có `PhoneCall`, nút đóng `ChevronsRight`, `Phone`/`ZaloIcon`/`Mail` ở từng sales; Footer 4 cột có `ChevronRight`, `MapPin`, `Phone`, `Printer`, `Mail`, `Globe`.
  - `/` Mobile (`502×732`, `overflowX=false`): cờ VN/UK sắc nét, Mobile Drawer hiện icon `Home`, `Newspaper`, `PhoneCall`.
  - `/san-pham/csi/sap2000` (`overflowX=false`): đủ 7 tab kèm icon thẳng hàng trên 1 dòng (`top=92`, `height=30`).
  - `/lien-he` (`overflowX=false`): nút `Gửi yêu cầu` có icon `Send`, 2 card văn phòng HN & HCM có `Building2`, `MapPin`, `Phone`, `Printer`, `Mail`.

## 5. Kiểm Duyệt Hệ Thống Hiệu Ứng & Lightbox (2026-12-21)
- Kiểm tra trực tiếp trên `http://localhost:3030` (Chrome DevTools MCP):
  - `/` (`overflowX=false`): xác nhận `animationName` thực tế của `cic-ken-burns` (Hero), `cic-hero-fade-up` (CTA/tiêu đề), `cic-phone-ring` (icon Hotline TopBar), `cic-slide-in-right` (panel `HOTLINE <<`), `.marquee-mask` (fade 2 mép marquee).
  - `/san-pham/csi/sap2000` (`overflowX=false`): phát hiện và sửa lỗi stacking context của Lightbox bị kẹt dưới sticky NavBar do `animation-fill-mode: both` có `transform` trên tab panel → đã chuyển Lightbox sang `createPortal(..., document.body)` (`z-[100]`) và bỏ `both` ở `.animate-fade-in`. Kiểm tra lại: `parentTag=BODY`, `zIndex=100`, `rect=1427×732`, hiển thị sắc nét giữa viewport, nhấn `Escape` đóng sạch (`dialogPresent=false`).

## 6. Kiểm Duyệt Phân Trang Số Tròn & Thanh "Hỗ Trợ Trực Tuyến" (2026-12-21)
- Đối chiếu trực tiếp với `https://consoft.vn/tin-tuc.html` qua Chrome DevTools MCP:
  - `/tin-tuc` (`overflowX=false`): hiển thị đúng dãy nút số **tròn** (`border-radius: 9999px`) **`1` `2` `3` `4` `5` `6` `Sau` `Cuối`** (`/tin-tuc?page=32`), và khi sang `/tin-tuc?page=2` có đủ `Đầu` / `Trước` / `1` / **`2`** / `3..6` / `Sau` / `Cuối`.
  - `/` (`overflowX=false`): thanh **`Hỗ trợ trực tuyến`** góc dưới phải (`269×39px`, 3 icon `Chat` / `Email` / `Phone`, `overlaps=false` với `HOTLINE <<` ở `y=307`); mở khung hiển thị rõ Hotline, Zalo, Email và form gửi thẳng vào `POST /api/leads`, đóng bằng `Escape`.

## 7. Kiểm Duyệt Tọa Độ `HOTLINE <<`, Chống Đè Widget & Tỷ Lệ Banner (2026-12-21)
- Đối chiếu song song `https://consoft.vn` vs `http://localhost:3030` (`vw=1444`, `vh=732`):
  - `HOTLINE <<`: `w=56px`, `h=55px`, **`distanceFromBottom=100px`** (khớp `55px` & `bottom: 100px` của `consoft.vn`); không che mũi tên Hero (`y=316..356`) và cách thanh `Hỗ trợ trực tuyến` (`y=693..732`) `61px`.
  - Cơ chế tự đóng chéo `cic:floating-open`: bấm `Hỗ trợ trực tuyến` khi `HOTLINE <<` đang mở → `hotlineAutoClosed=true`, `supportOpened=true`.
  - Hero Slider: `h=420px` khớp bản gốc, khử lặp `title === description`.
  - Ô search TopBar: placeholder `"Tìm kiếm..."` hiển thị đầy đủ không cắt cụt.
  - Banner riêng `/san-pham/pm-ket-cau`: `1920×500` → `1429×372` (`ratioMatch=true`, không cắt mép).
  - Footer cột Chi nhánh TP.HCM: đã bổ sung dòng Website `www.cic.com.vn | www.consoft.vn` (`hcmHasWebsite=true`).

## 8. Kiểm Duyệt Phương Án A (Tông Sáng CIC) & Sửa Giật `PartnerMarquee` (2026-12-22)
- `/` & `/san-pham/csi/sap2000` (`overflowX=false`):
  - `navBg=rgb(255,255,255)` (nền trắng viền cam `2px`), `footerBg=rgb(11,27,54)` (`#0B1B36` dịu hơn `#060F20`), `supportBg=rgb(234,88,12)` (Cam CIC nổi bật trên nền Footer tối), `fbBg=rgb(37,99,235)` (xanh Facebook).
  - `PartnerMarquee`: `half0Width=4784px`, `half1Width=4784px` (**`widthDiff=0px`**), **`52/52` ảnh `loading="eager"` đã tải đủ**, tốc độ tuyến tính đều `-1558.4px → -1580.48px` trong `300ms` (`≈ 73.6 px/s`, `65s/vòng`).

## 9. Ghi Chú Tinh Chỉnh Sau Audit
- Có thể đổi `loading="eager"` cho logo đầu tiên của `PartnerMarquee` và iframe Google Maps trên `/lien-he` nếu muốn chụp fullPage hiện ngay tức thì (hiện đang tối ưu hiệu năng bằng `loading="lazy"` mặc định).
