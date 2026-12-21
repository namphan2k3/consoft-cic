# Ma Trận Template Giao Diện (`T01..T10`)

Mọi template áp dụng bố cục sắc cạnh (`rounded-none`), khung `.wrap` (`1280px`), font `Noto Sans`, bảng màu CIC (`#EA580C` / `#0B1B36`) và logo **CIC Since 1990**.

| Mã | Route VI / EN | Header Variant | Cấu trúc chính |
| :--- | :--- | :--- | :--- |
| T01 | `/` · `/en` | `transparent` | Hero Slider, Lưới danh mục phần mềm cốt lõi, Sản phẩm nổi bật, Tin tức mới, Lưới đối tác, Contact Band |
| T02 | `/san-pham` · `/en/products` | `transparent` | Banner tối, Lưới danh mục gốc & con nổi bật, thanh tìm kiếm nhanh |
| T03 | `/san-pham/[category]` · `/en/products/[category]` | `transparent` | Sidebar cây danh mục đa cấp + lọc/tìm kiếm bỏ dấu + lưới sản phẩm |
| T04 | `/san-pham/[category]/[slug]` · `/en/products/[category]/[slug]` | `light` | Breadcrumb, Tổng quan + CTA báo giá, Hệ thống Tab tính năng (`product_tabs`), Video, Vote, SP liên quan |
| T05 | `/tin-tuc` · `/en/news` | `navy` | Masthead Navy `#0B1B36`, lọc chuyên mục, tìm kiếm live, Editorial Top + lưới bài viết |
| T06 | `/tin-tuc/[slug]` · `/en/news/[slug]` | `light` | Breadcrumb, bài đọc `max-w-[780px]`, HTML sanitize, bài viết liên quan |
| T07 | `/dao-tao` · `/en/training` | `navy` | Masthead Navy, danh sách khóa đào tạo/dịch vụ |
| T08 | `/gioi-thieu/[slug]` · `/en/about/[slug]` | `light` | Breadcrumb, nội dung trang tĩnh HTML sanitize |
| T09 | `/lien-he` · `/en/contact` | `light` | Thông tin VG Building, bản đồ, Hotline Bắc/Nam, Form yêu cầu tư vấn |
| T10 | `/tim-kiem` · `/en/search` | `light` | Kết quả hợp nhất sản phẩm + bài viết theo từ khóa bỏ dấu |
