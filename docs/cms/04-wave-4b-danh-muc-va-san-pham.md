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
- **2 màn hình CMS mới (100% tiếng Việt tự nhiên, không cuộn ngang `<= 960px`):**
  - `/admin/categories`: cây danh mục thụt đầu dòng, lọc theo cấp/trạng thái, bật/tắt hiện sản phẩm trên menu, đổi thứ tự, bật/tắt hiển thị, form song ngữ VI/EN + TipTap + ảnh banner + SEO.
  - `/admin/products`: lọc danh mục/nổi bật/trạng thái, ghim **Nổi bật trang chủ**, đổi thứ tự, bật/tắt hiển thị, form 4 tab (`Thông tin chung`, `Mô tả & Cấu hình` với **2 trình soạn thảo TipTap độc lập**, `Tài liệu & Video` kèm preview, `Tìm kiếm Google`), hộp thoại quản lý **Các mục tính năng** kèm ảnh minh họa phụ (`subTabs`).
