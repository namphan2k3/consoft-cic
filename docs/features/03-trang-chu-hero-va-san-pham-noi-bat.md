# Module Doc – Trang Chủ (Hero Slider 8 Slide & Sản Phẩm Nổi Bật 3×2)

- **File thành phần:**
  - `src/components/pages/home-view.tsx` (`/` & `/en`)
  - `src/components/sections/hero-slider.tsx` (8 slide từ `banners`, chiều cao chuẩn `420px` khớp `consoft.vn`, khử trùng lặp `title === description`, nút cam CIC `#EA580C` kèm icon `ArrowRight`, dots, prev/next, auto-play pause on hover, phím mũi tên)
  - `src/components/sections/featured-products-grid.tsx` (Tiêu đề `SẢN PHẨM NỔI BẬT` / *"Công nghệ cho một thế giới tốt đẹp hơn"*, lưới 3 cột × 2 hàng gồm đúng 6 sản phẩm `home=1`)
- **Lỗi cũ đã sửa:**
  - Hàng 2 Sản phẩm nổi bật (`PLAXIS 3D`, `OpenRail Designer`, `OpenBridge Designer`) bị ẩn trắng trên màn đầu do WOW.js `zoomIn` → nay hiện ngay tức thì.
  - Độ tương phản chữ trên slide được cân bằng sáng rõ bằng lớp scrim `from-brand-navy/65 via-brand-navy/25` kèm `drop-shadow-sm` cho tiêu đề (chốt Phương án A).
  - Đổi toàn bộ màu xanh cyan/đỏ cũ sang chuẩn CIC (`#0B1B36` / `#EA580C`).
  - **Hiệu ứng (2026-12-21):** Hero Slider **Ken Burns zoom-out `5.5s`** (`.animate-ken-burns`), tiêu đề/mô tả/CTA `.animate-hero-fade-up`, vuốt cảm ứng mobile (`>= 45px`), card SP nổi bật hover nhấc nhẹ `-translate-y-1` & ảnh zoom `1.04` (xem `docs/features/11-he-thong-hieu-ung-va-chuyen-dong-ui.md`).
