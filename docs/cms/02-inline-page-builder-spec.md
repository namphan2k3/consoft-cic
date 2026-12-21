# CMS 02 – Quy Chuẩn Xem Trước Nháp & Song Ngữ Chia Tab

- **Chế độ Xem nháp (`?preview=1`):** Mọi trang Storefront khi nhận `?preview=1` bắt buộc gọi `getServerAdminSession()` trên Server Component. Khách vãng lai không có phiên hợp lệ chỉ thấy bản ghi `status = "published"`.
- **Soạn thảo Song ngữ (`1 row = 1 entity`):**
  - Mỗi form (`products`, `categories`, `articles`, `pages`, `banners`) chia 2 Tab `[ Tiếng Việt (Gốc) | Tiếng Anh (EN) ]` dùng chung 1 component `<BilingualTranslationPanel />`.
  - Hỗ trợ trạng thái bản dịch `none | legacy_import | ai_draft | approved`.
  - Cập nhật `status` hoặc `sortOrder` trên bảng list dùng **Atomic Partial PATCH** để không ghi đè làm mất `enData` hay `product_tabs`.
