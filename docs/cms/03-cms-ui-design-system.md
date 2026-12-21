# CMS 03 – Hệ Thống Giao Diện Quản Trị (`/admin`)

- **Ngôn ngữ thị giác:** Đồng bộ bộ màu CIC (`#0B1B36` Sidebar/Header, `#EA580C` nhấn chính, `#F8FAFC` nền workspace, `#E2E8F0` đường viền).
- **Chính sách Bảng Danh Sách Cấm Cuộn Ngang (`Zero Horizontal Scroll <= 960px`):**
  - Lược bỏ ảnh thumbnail thừa trong bảng list để tối ưu không gian ngang.
  - Xếp tầng thông tin 2 dòng/ô (Tiêu đề + Slug/Mã; Danh mục + Cập nhật; Trạng thái xuất bản + Trạng thái EN).
  - Cột Thao tác tinh gọn `<= 140px` (`Sửa` + icon buttons có tooltip).
  - Tablet/Mobile (`< 1024px`): Sidebar chuyển thành Off-Canvas Drawer, bảng tự chuyển sang Stacked Cards.
- **Tương tác an toàn:** Cấm tuyệt đối `window.confirm()`, `window.alert()`, `window.prompt()`. Bắt buộc dùng `<AdminConfirmDialog />` và `<AdminAlertBanner />`.
