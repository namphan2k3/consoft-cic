# Module Doc – Danh Mục Đa Cấp & Trang Chi Tiết Sản Phẩm 7 Tab

- **File thành phần:**
  - `src/components/pages/products-hub-view.tsx` (`/san-pham`, `/en/products`, kèm icon `ArrowRight` ở CTA `Xem chi tiết`)
  - `src/components/pages/category-view.tsx` (`/san-pham/[category]`, `/en/products/[category]`)
  - `src/components/sections/category-product-grid.tsx` (Lọc nhanh bỏ dấu tiếng Việt + lưới 3 cột SP)
  - `src/components/pages/product-detail-view.tsx` (`/san-pham/[category]/[slug]`, `/en/products/[category]/[slug]`, banner riêng `h-auto w-full` không cắt mép qua `<PageBanner />`, JSON-LD `SoftwareApplication`, SP liên quan)
  - `src/components/sections/product-detail-tabs.tsx` (7 tab dính cố định `sticky top-[52px]` kèm icon `lucide-react`: **Tổng quan (`Info`) | Tính năng (`Layers`) | Tài liệu (`FileText`) | Video (`PlayCircle`) | Cấu hình (`Cpu`) | Dùng thử (`Download`) | Báo giá (`BadgeDollarSign`)**, link `Mở tài liệu` kèm `ExternalLink`)
  - `src/components/sections/product-features-panel.tsx` (Sticky feature pills + `IntersectionObserver` scrollspy + **sub-tab ảnh/chú thích** từ `factories.properties`)
- **Lỗi cũ đã sửa:**
  - Thay `jquery.easytabs` + scroll lag bằng React accessible tabs (`role="tablist"` / `aria-selected`).
  - Sửa dấu backtick thừa ở SEO title SAP2000.
  - Form Dùng thử (`#try`) & Báo giá (`#pricing`) dùng chung `<LeadForm />` → `POST /api/leads` (sửa lỗi ghi trùng 2 lần và typo `type="sublit"`).
  - PDF/ảnh ở `#compare` và iframe YouTube ở `#watch` được sanitize an toàn.
  - **Hiệu ứng (2026-12-21):** Card Hub/Danh mục/SP liên quan hover nhấc nhẹ `-translate-y-1`; thanh 7 tab gạch chân cam active + đổi tab/sub-tab ảnh fade mượt `.animate-fade-in`; tích hợp **Lightbox phóng to ảnh kỹ thuật** trong tab Tính năng (click ảnh để xem rõ, đóng bằng `Esc` hoặc click nền tối).
