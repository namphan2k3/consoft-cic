# Ma Trận Template Giao Diện `consoft-web` (Đối Chiếu 1:1 `consoft.vn`)

> Giữ nguyên cấu trúc nhận diện để khách quen nhận ra ngay `consoft.vn`. Chỉ nâng cấp tech stack, sửa lỗi UX/responsive và áp dụng **bảng màu CIC (`#EA580C` / `#0B1B36` / `#060F20`) + logo CIC Since 1990**.

## Khung Dùng Chung Mọi Trang (Global Shell)
1. **Top Utility Bar (trắng):** Logo **CIC Since 1990** + Tên công ty (`#0B1B36`) + 2 Hotline (`+84 859999698`, `+84 886916666`) + Zalo + Ô tìm kiếm + Icon Facebook/YouTube.
2. **Sticky Nav Bar (`bg-brand-navy` `#0B1B36`, hover/active `bg-brand-primary` `#EA580C`):** Home + Tin tức + 6 danh mục gốc (`PM Kết cấu`, `Bentley`, `CAD-CAM`, `BIM Tools`, `Solutions`, `SP khác`) dropdown 3 cấp sạch (không đè chữ) + Liên hệ + cờ **VI / EN**.
3. **Dải `KHÁCH HÀNG CỦA CHÚNG TÔI`:** Marquee ngang 45 logo `partners`.
4. **Footer 4 cột (`bg-brand-footer` `#060F20`):** Giới thiệu (5 mục) | Danh mục (6 mục có link thật) | Trụ sở Hà Nội | Chi nhánh TP.HCM.
5. **Drawer `HOTLINE <<` nổi bên mép phải (`bg-brand-primary`):** Mở danh sách chuyên viên Bắc/Nam (Điện thoại / Zalo / Email).

## Danh Sách Template Trang (`T01..T09`)
| Mã | Route VI / EN | Chuẩn đối chiếu `consoft.vn` | Cấu trúc chính |
| :--- | :--- | :--- | :--- |
| T01 | `/` · `/en` | `https://consoft.vn/` | Hero Slider 8 slide → `SẢN PHẨM NỔI BẬT` (lưới 3×2 hiện ngay đủ 6 SP) |
| T02 | `/san-pham` · `/en/products` | `/du-an.html` | Hub toàn bộ danh mục phần mềm |
| T03 | `/san-pham/[category]` · `/en/products/[category]` | `/pm-ket-cau.html` | Banner ngang → Tiêu đề danh mục → Lưới 3 cột SP (+ lọc nhanh bỏ dấu) |
| T04 | `/san-pham/[category]/[slug]` · `/en/products/[category]/[slug]` | `/csi/sap2000.html` | Banner SP → **7 Tab Sticky** (`Tổng quan \| Tính năng \| Tài liệu \| Video \| Cấu hình \| Dùng thử \| Báo giá`) + pill scrollspy & sub-tab ảnh |
| T05 | `/tin-tuc` · `/en/news` | `/tin-tuc.html` | Banner ngang → Tiêu đề → Lưới 3 cột bài viết + phân trang (+ tìm kiếm bỏ dấu) |
| T06 | `/tin-tuc/[slug]` · `/en/news/[slug]` | `/tin-tuc/*.html` | Banner → Chi tiết bài viết `max-w-[780px]` + HTML sanitize + bài liên quan |
| T07 | `/gioi-thieu/[slug]` · `/en/about/[slug]` | `/*/gt-*.html` | 5 mục Giới thiệu từ Footer & trang tĩnh |
| T08 | `/lien-he` · `/en/contact` | `/lien-he.html` | Banner → Form Liên hệ → 2 cột **Hà Nội + TP.HCM** kèm **2 bản đồ đúng địa chỉ** |
| T09 | `/tim-kiem` · `/en/search` | `/tim-kiem.html` | Kết quả hợp nhất sản phẩm + bài viết bỏ dấu (VN/EN) |
