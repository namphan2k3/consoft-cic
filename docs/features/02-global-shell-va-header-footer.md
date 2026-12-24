# Module Doc – Global Shell, Header 2 Tầng, Marquee & Footer 4 Cột

- **File thành phần:**
  - `src/components/ui/brand-icons.tsx` (Bộ 5 SVG component sắc nét thay chữ: `VietnamFlagIcon`, `UkFlagIcon`, `ZaloIcon`, `FacebookIcon`, `YoutubeIcon`)
  - `src/components/layout/storefront-shell.tsx` (Server Component gom dữ liệu song song qua `Promise.all`)
  - `src/components/layout/site-top-bar.tsx` (Logo **CIC Since 1990**, tên công ty, icon `PhoneCall` + 2 hotline + **icon `ZaloIcon` không chữ**, search nút Cam CIC, **icon brand đặc `FacebookIcon` xanh `bg-blue-600` / `YoutubeIcon` Cam CIC**)
  - `src/components/layout/nav-flyout-position.ts` (Pure helper tính tọa độ menu thông minh: tự đẩy lên bám mép dưới viewport, giới hạn `maxHeight` dưới navbar dính, tự lật trái khi sát cạnh phải và căn phải cho dropdown cấp 2)
  - `src/components/layout/site-nav-bar.tsx` (Sticky **nền trắng viền dưới Cam CIC `2px`**, chữ Navy, active Cam CIC, Home icon, 6 danh mục gốc, dropdown 3 cấp sạch **không chồng lấp / không bị che cạnh dưới hoặc phải màn hình**, thanh cuộn mảnh `.cic-menu-scroll` khi quá cao, **icon quốc kỳ VN/UK thay chữ `VI`/`EN`** giữ nguyên ngữ cảnh trang, Mobile drawer nền sáng có icon `Home`/`Newspaper`/`PhoneCall`, đóng bằng `Escape`)
  - `src/components/layout/partner-marquee.tsx` (`KHÁCH HÀNG CỦA CHÚNG TÔI`, **2 nửa song sinh độc lập `widthDiff=0px`**, khung cố định `144×56px`, `loading="eager"`, `translate3d` GPU 65s, pause on hover, hỗ trợ `prefers-reduced-motion`)
  - `src/components/layout/site-footer.tsx` (4 cột nền **`brand-navy` `#0B1B36`** viền trên Cam CIC `3px` + dải bản quyền `brand-footer` `#060F20`: Giới thiệu 5 mục, Danh mục 6 link thật kèm `ChevronRight`, Trụ sở HN & Chi nhánh TP.HCM kèm icon `MapPin`, `Phone`, `Printer`, `Mail`, `Globe`)
  - `src/components/layout/hotline-drawer.tsx` (Tab cam CIC `HOTLINE <<` gọn `w-[56px]` dính **`bottom-[100px] right-0 z-[45]`** khớp `consoft.vn`, nút đóng `ChevronsRight`, tiêu đề `PhoneCall`, Bắc/Nam: `Phone` SĐT / **icon `ZaloIcon` không chữ** / `Mail`, tự đóng khi mở widget khác qua sự kiện `cic:floating-open`)
  - `src/components/layout/online-support-widget.tsx` (Thanh ngang **`Hỗ trợ trực tuyến`** nền **Cam CIC** cố định góc dưới phải `bottom-0`, kèm 3 icon nhanh `MessageSquare` / `Mail` / `PhoneCall`, mở khung gửi tin nhắn vào `POST /api/leads` + kênh Hotline/Zalo/Email — thay thế an toàn cho PureChat `<script>` cũ, tự đóng khi mở `HOTLINE <<`)
- **Lỗi cũ đã sửa:**
  - Dropdown 3 cấp trong suốt/đè chữ lên nhau & đè Hero Slider.
  - Link cột `Danh mục` ở Footer để rỗng (`href=""`) và link `hinh-anh.html` trả trang trắng.
  - Bỏ icon Skype/Yahoo cũ, thay bằng icon SĐT `tel:` / **icon `ZaloIcon`** / icon `Mail` (thay nút chữ `"Zalo"`).
  - Đồng bộ toàn bộ vị trí dùng icon bên `consoft.vn` cũ (cờ `vn.png`/`en.png`, `hotline_03.gif`, `social_03.png`/`social_09.png`, `lien he zalo.jpeg`, `fa-angle-double-right`) sang SVG / `lucide-react` sắc nét, không dùng chữ thay icon.
  - **Hiệu ứng (2026-12-21):** `PhoneCall` rung chuông nhẹ cách quãng `4s` (`.animate-phone-ring`), dropdown 3 cấp trượt mượt (`translate`), `HOTLINE <<` drawer trượt phải `.animate-slide-in-right`, Marquee mờ dần 2 mép `.marquee-mask` + logo hover scale (`docs/features/11-he-thong-hieu-ung-va-chuyen-dong-ui.md`).
  - Bỏ `<script>` copy-block lỗi dấu ngoặc cong & PureChat script.
