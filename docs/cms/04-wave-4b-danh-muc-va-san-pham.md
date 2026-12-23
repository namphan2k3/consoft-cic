# CMS 04 – Wave 4B: Danh Mục Phần Mềm, Sản Phẩm, Các Mục Tính Năng & Nâng Cấp TipTap

## 1. Phạm Vi Hoàn Thành
- **Nâng cấp trình soạn thảo `RichTextEditor` (TipTap v2):**
  - Tách gọn thành `src/components/admin/rich-text-toolbar.tsx` và `src/components/admin/rich-text-editor.tsx`.
  - Khắc phục triệt để đồng bộ khi chuyển **Tiếng Việt ↔ English** (kể cả khi đang ở chế độ `Mã HTML`), hỗ trợ nhiều trình soạn thảo độc lập trong cùng một hộp thoại.
  - Đầy đủ công cụ: Hoàn tác/Làm lại, Đoạn văn, H2/H3/H4, Đậm/Nghiêng/Gạch chân/Gạch ngang, Màu chữ, Xóa định dạng, Căn trái/giữa/phải/**đều**, Danh sách chấm/số, Trích dẫn, Đường kẻ ngang, Liên kết, Ảnh, YouTube, Bảng (kèm thanh thao tác **+ cột, xóa cột, + hàng, xóa hàng, gộp ô, tách ô, hàng tiêu đề, xóa bảng**), Mã HTML, Toàn màn hình, Đếm từ/ký tự.
  - Hộp thoại inline có kiểm tra an toàn (chặn `javascript:`, `vbscript:`, `data:`, link ngoài YouTube; không dùng `window.prompt/alert`).
- **Tiện ích video & an toàn (`src/lib/sanitize-html.ts`):** thêm `extractYouTubeVideoId()`, `normalizeVideoEmbedInput()`, `isSafeLinkUrl()`, `isSafeImageUrl()`.
- **Tầng dữ liệu 3 lớp & API quản trị (`categories`, `products`, `product_features`):**
  - Bổ sung `findById`, `create`, `update` (**Atomic Partial PATCH**), `delete` cho cả `mock.repo.ts` và `db.repo.ts`.
  - Chặn danh mục cha vòng lặp (tự làm cha hoặc chọn danh mục con làm cha).
  - Khử trùng `slug`, tự đồng bộ `categorySlug` khi đổi danh mục sản phẩm, tự làm sạch HTML VI/EN trước khi lưu, lưu `en_status` tương thích ràng buộc CHECK trong PostgreSQL (`'none' | 'legacy_import'`).
  - 6 API routes (`src/app/api/admin/categories/**`, `src/app/api/admin/products/**`) đều kiểm tra quyền tối thiểu `editor`, ghi `audit_logs` và gọi `revalidateStorefrontPaths()`.
- **2 phân hệ CMS mới (100% tiếng Việt tự nhiên, không cuộn ngang `<= 960px`, form dài tách thành trang riêng 2 cột theo quy chuẩn):**
  - **Danh mục phần mềm:**
    - `/admin/categories`: cây danh mục thụt đầu dòng, lọc theo cấp/trạng thái, bật/tắt hiện sản phẩm trên menu, đổi thứ tự, bật/tắt hiển thị, xóa qua `<AdminConfirmDialog>`.
    - `/admin/categories/new` & `/admin/categories/[id]`: trang soạn thảo 2 cột (Thông tin & mô tả TipTap + SEO bên trái; Xuất bản, phân cấp danh mục cha, ảnh banner bên phải), dùng chung `<AdminEditorHeader>`.
  - **Sản phẩm & Các mục tính năng:**
    - `/admin/products`: lọc danh mục/nổi bật/trạng thái, ghim **Nổi bật trang chủ**, đổi thứ tự, bật/tắt hiển thị, xóa qua `<AdminConfirmDialog>`.
    - `/admin/products/new` & `/admin/products/[id]`: trang soạn thảo 2 cột rộng rãi (có thanh nhảy nhanh `#thong-tin`, `#tong-quan`, `#cau-hinh`, `#tai-lieu-video`, `#tim-kiem-google`, **2 trình soạn thảo TipTap độc lập**, tài liệu & video preview 16:9, SEO bên trái; Xuất bản, phân loại, ảnh đại diện & banner bên phải).
    - `/admin/products/[id]/features`: trang riêng quản lý **Các mục tính năng** kèm ảnh minh họa phụ (`subTabs`), chuyển qua lại mượt với tab `Thông tin sản phẩm` trên `<AdminEditorHeader>`.
- **Cải tiến Menu Sidebar (`AdminWorkspaceShell` + `.cic-sidebar-scroll`):**
  - Thanh cuộn tối mảnh trong suốt `5px` thay thanh cuộn trắng mặc định Windows.
  - Bề rộng `w-[264px]`, nhãn ngắn gọn không cắt chữ `...` (`Tin tức`, `SEO & Chuyển hướng`).
  - Trạng thái active vạch cam trái `3px` + nền sáng nhẹ trên navy (dịu mắt hơn mảng cam đặc).
  - Gom các chức năng chưa mở vào 1 nhóm đóng/mở gọn `Chức năng sắp ra mắt (N)` (mặc định đóng).
