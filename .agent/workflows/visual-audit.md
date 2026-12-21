---
description: Kiểm duyệt trực quan & đối chiếu song song bằng Chrome DevTools MCP giữa consoft.vn (gốc) và localhost:3030 (mới)
---
# /visual-audit <route>

Mọi mẫu trang ở Phase 2 và Phase 4 bắt buộc kiểm duyệt trực quan **so sánh song song bằng Chrome DevTools MCP** giữa web gốc và web mới — không chỉ chạy unit test chữ.

1. Mở 2 tab bằng Chrome DevTools MCP:
   - Tab A (Chuẩn đối chiếu): `https://consoft.vn/<legacy-route>`
   - Tab B (Bản mới): `http://localhost:3030/<new-route>` (và bản `/en/...`)
2. Kiểm tra 2 kích thước khung nhìn bắt buộc:
   - **Desktop (`1440 x 900`):** Chụp fullPage/viewport screenshot cả 2 tab, đối chiếu:
     - Nhận diện cấu trúc `consoft.vn`: Header 2 tầng, menu ngang sticky 3 cấp (hover kiểm tra **không chồng lấp**), Hero Slider, lưới SP nổi bật **đủ 6 sản phẩm (2 hàng hiện ngay)**, dải Khách hàng marquee, Footer 4 cột (HN + TP.HCM), Drawer `HOTLINE <<`.
     - Nhận diện CIC mới: Logo **CIC Since 1990**, bảng màu `#EA580C` / `#0B1B36` / `#060F20`, không còn màu xanh cyan cũ (`#009CE0`) hay nút đỏ cũ (`#D31924`).
   - **Mobile (`375 x 812`):** Chụp screenshot kiểm tra menu mobile mở/đóng (click & `Escape`), không tràn ngang (`overflow-x`), bảng/ảnh/video HTML di sản co giãn mượt.
3. Kiểm tra chức năng & console errors (`list_console_messages`, `evaluate_script`):
   - **0 lỗi JS/Console** và **0 ảnh vỡ (`naturalWidth > 0`)**.
   - Trang chi tiết sản phẩm: đủ **7 tab** (`Tổng quan | Tính năng | Tài liệu | Video | Cấu hình | Dùng thử | Báo giá`), tab `Tính năng` có scrollspy + sub-tab ảnh hoạt động tốt.
   - Đổi ngôn ngữ **VI ↔ EN**, tìm kiếm bỏ dấu, gửi thử form Báo giá / Dùng thử / Liên hệ.
4. Ghi kết quả đối chiếu (kèm danh sách lỗi đã sửa so với web gốc) vào `docs/07-nhat-ky-lam-viec.md`.
