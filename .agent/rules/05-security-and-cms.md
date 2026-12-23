# Rule 05 – Bảo Mật Zero-Trust & Quy Chuẩn Quản Trị CMS (`/admin`)

1. **Xác thực bắt buộc ở tầng Route Handler (`Defense-in-Depth`):**
   - Mọi file `src/app/api/admin/**/route.ts` (trừ `/auth/login`) và `/api/upload` bắt buộc gọi `await requireAdminApiAuth(request, permission)` ở dòng đầu tiên.
   - Không bao giờ fallback sang mật khẩu mặc định, tài khoản đầu tiên hay cookie rỗng.
2. **Định danh người thao tác (`actorId`):**
   - `changed_by` trong `audit_logs` chỉ lấy từ `session.sub` đã ký HMAC, cấm đọc từ `request.body`.
3. **Bảo vệ chế độ Xem Nháp (`?preview=1`):**
   - Server Component phải xác thực `getServerAdminSession()`; khách chưa đăng nhập chỉ nhận bản ghi `status = "published"`.
4. **Cập nhật một phần nguyên tử (`Atomic Partial PATCH`):**
   - Khi đổi nhanh `status` hoặc `sortOrder`, chỉ cập nhật đúng cột đó — tuyệt đối không ghi đè làm mất `tabs`, `enData` hay metadata SEO.
5. **Cô lập Schema PostgreSQL `consoft_web`:**
   - Toàn bộ bảng, index, function, trigger, RLS đặt trong schema `consoft_web`. Cấm động vào `public.*`, `auth.*` hay `altus_web.*`.
6. **Xử lý HTML di sản an toàn (XSS Prevention):**
   - Mọi nội dung HTML từ CKEditor cũ (`products`, `product_tabs`, `articles`, `static_pages`) bắt buộc đi qua sanitizer (loại bỏ `<script>`, `on*=` handlers, `javascript:` URLs — đặc biệt loại bỏ PureChat `<script>` nhúng sẵn trong `static_pages` id=45) trước khi render.
7. **UX thân thiện & hạn chế từ kỹ thuật trên giao diện CMS:**
   - Tuân thủ đầy đủ `docs/cms/03-quy-chuan-ux-ngon-ngu-va-component-dung-chung.md`: chỉ làm đủ chức năng như `AdminCP` cũ nhưng dễ dùng hơn; không đưa thuật ngữ kỹ thuật (`Zero-Trust`, `HMAC`, `RBAC`, `Audit`, `Slug`, `Leads`, `Schema`, `Wave`) ra UI người dùng; tái sử dụng bộ utility & component dùng chung (`admin-labels.ts`, `slug.ts`, `csv.ts`, `revalidate-storefront.ts`, `AdminPageHeader`, `AdminModal`, `AdminStatusToggle`, `AdminBilingualTabs`, `AdminImageField`, `AdminOrderInput`).
