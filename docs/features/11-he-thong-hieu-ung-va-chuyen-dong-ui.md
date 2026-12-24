# Module Doc – Hệ Thống Hiệu Ứng & Chuyển Động UI (`consoft-web`)

## 1. Nguyên Tắc Thiết Kế Chuyển Động
- **Thuần CSS GPU (`transform`, `opacity`):** Không cài thêm thư viện animation nặng (`framer-motion`, `wow.js`, `hammer.js`, `jquery.simplyscroll`).
- **Không bao giờ ẩn trắng nội dung trước khi cuộn:** Mọi card và section luôn hiển thị ngay từ khung đầu (sửa triệt để lỗi `WOW.js zoomIn 3s` trên `consoft.vn` cũ).
- **Tôn trọng `prefers-reduced-motion: reduce`:** Toàn bộ `@keyframes` và `transition` tự động tắt qua block bảo vệ sẵn có tại `src/app/globals.css`.

## 2. Bảng Đối Chiếu 7 Hiệu Ứng (`consoft.vn` cũ → `consoft-web` mới)
| # | Trang / Khu vực | Hiệu ứng `consoft.vn` cũ | Hiệu ứng `consoft-web` mới | Keyframe / Class |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Global Shell – TopBar** | Ảnh GIF động `hotline_03.gif` | Icon `PhoneCall` rung chuông nhẹ cách quãng `4s/lần` | `.animate-phone-ring` |
| 2 | **Global Shell – Nav 3 cấp & Mobile Drawer** | Fade `0.2s` + jQuery `fixed` | Dropdown cấp 1 trượt xuống nhẹ, flyout cấp 2 trượt ngang, Mobile drawer fade vào mượt | `translate-y-1.5 → 0`, `-translate-x-1 → 0`, `.animate-fade-in` |
| 3 | **Global Shell – `HOTLINE <<` Drawer** | `animated bounceInRight` (2015) | Nút mép phải nhích nhẹ khi hover; panel trượt mượt từ phải `240ms cubic-bezier` | `.animate-slide-in-right` |
| 4 | **Global Shell – Marquee Khách hàng** | `jQuery simplyScroll` | CSS GPU `cic-marquee` **`translate3d` `65s`**, **2 nửa song sinh `widthDiff=0px`**, ô cố định `144×56px`, `loading="eager"`, pause on hover + **fade mờ 2 mép trái/phải** + logo hover scale | `.marquee-mask`, `will-change: transform`, `hover:scale-105` |
| 5 | **Trang chủ – Hero Slider (8 slide)** | SequenceJS Ken Burns `5s` + Hammer swipe | **Ken Burns zoom-out mượt (`scale 1.08 → 1`, `5.5s`)**, tiêu đề/mô tả/CTA fade-up `450ms`, vuốt cảm ứng mobile (`>= 45px`), mũi tên CTA nhích phải | `.animate-ken-burns`, `.animate-hero-fade-up`, `onTouchStart/End` |
| 6 | **Trang chủ, Hub SP, Danh mục, Tin tức, Liên quan** | `WOW.js zoomIn 3s` (ẩn hàng 2) | **Bỏ hoàn toàn `WOW.js`**; mặc định SSR `opacity: 1` (không bao giờ ẩn trắng), thẻ dưới fold hiện nhẹ lần lượt khi cuộn tới (`translateY(14px) → 0`, `420ms`, stagger `45–55ms`, chỉ chạy 1 lần, tắt khi gõ tìm kiếm trực tiếp); hover nhấc nhẹ `-translate-y-1` + ảnh zoom `1.04` | `ScrollReveal`, `.cic-reveal`, `computeStaggerDelay` |
| 7 | **Chi tiết SP 7 Tab & Sub-tabs Tính năng** | `easytabs` + `Lightbox` + scroll lag | Chuyển 7 tab & sub-tab ảnh fade mượt `220ms`, tab active gạch chân cam, **Lightbox phóng to ảnh kỹ thuật** (mở bằng click, đóng bằng `Esc` hoặc click nền tối) | `.animate-fade-in`, `role="dialog" aria-modal="true"` |
| 8 | **Nội dung bài viết, Giới thiệu, Trang tĩnh & Liên hệ** | `WOW.js` / tĩnh | Khối nội dung chính xuất hiện nhẹ `360ms` (`translateY(10px) → 0`) sau `PageBanner`; 2 thẻ văn phòng Hà Nội / TP.HCM dùng `ScrollReveal` stagger `0/70ms`. **Không áp dụng cho Hero, `PageBanner` và toàn bộ CMS `/admin/**`.** | `.animate-page-enter`, `ScrollReveal` |

## 3. Hiệu Ứng Cũ Đã Loại Bỏ Vĩnh Viễn
- `WOW.js` + `animate.css` (`data-wow-duration="3s"` gây ẩn nội dung).
- `bounceInRight` giật nảy đời 2015 trên drawer Hotline.
- Filter CSS `saturate(6) hue-rotate(16deg)` làm biến màu ảnh.
- `jQuery .animate({ scrollTop })` gây trễ `500ms` khi đổi tab sản phẩm.
