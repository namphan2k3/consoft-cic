---
description: Kiểm duyệt trực quan trang consoft-web trên Desktop & Mobile cho cả VI và EN
---
# /visual-audit <route>

1. Mở trang trên `http://localhost:3030/<route>` (VI) và `/en/...` (EN) bằng Chrome DevTools MCP hoặc Browser.
2. Kiểm tra 2 kích thước bắt buộc:
   - **Desktop (`1440 x 900`):** Chế độ Header, độ tương phản logo **CIC Since 1990**, bảng màu `#EA580C` / `#0B1B36`, khung `.wrap` (`1280px`), `rounded-none`, không vỡ bảng/ảnh HTML di sản.
   - **Mobile (`375 x 812`):** Menu mobile đóng/mở bằng click & `Escape`, không tràn ngang (`overflow-x`).
3. Kiểm tra tương tác: chuyển ngôn ngữ VI/EN, tìm kiếm tiếng Việt bỏ dấu, lọc danh mục đa cấp, chuyển tab sản phẩm (`product_tabs`), gửi form tư vấn.
4. Ghi kết quả đối chiếu vào `docs/07-nhat-ky-lam-viec.md`.
