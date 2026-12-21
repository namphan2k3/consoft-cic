# Module Doc – Global Shell, Header 2 Tầng, Marquee & Footer 4 Cột

- **File thành phần:**
  - `src/components/layout/storefront-shell.tsx` (Server Component gom dữ liệu song song qua `Promise.all`)
  - `src/components/layout/site-top-bar.tsx` (Logo **CIC Since 1990**, tên công ty, 2 hotline + Zalo, search, FB/YT)
  - `src/components/layout/site-nav-bar.tsx` (Sticky `bg-brand-navy`, 6 danh mục gốc, dropdown 3 cấp sạch **không chồng lấp**, VI/EN switcher giữ nguyên ngữ cảnh trang, Mobile drawer đóng bằng `Escape`)
  - `src/components/layout/partner-marquee.tsx` (`KHÁCH HÀNG CỦA CHÚNG TÔI`, CSS infinite marquee pause on hover, hỗ trợ `prefers-reduced-motion`)
  - `src/components/layout/site-footer.tsx` (4 cột nền `brand-footer` `#060F20`: Giới thiệu 5 mục, Danh mục 6 link thật, Trụ sở HN, Chi nhánh TP.HCM)
  - `src/components/layout/hotline-drawer.tsx` (Tab cam CIC `HOTLINE <<` dính mép phải, Bắc/Nam: SĐT / Zalo / Email)
- **Lỗi cũ đã sửa:**
  - Dropdown 3 cấp trong suốt/đè chữ lên nhau & đè Hero Slider.
  - Link cột `Danh mục` ở Footer để rỗng (`href=""`) và link `hinh-anh.html` trả trang trắng.
  - Bỏ icon Skype/Yahoo cũ, thay bằng SĐT `tel:` / Zalo / Email.
  - Bỏ `<script>` copy-block lỗi dấu ngoặc cong & PureChat script.
