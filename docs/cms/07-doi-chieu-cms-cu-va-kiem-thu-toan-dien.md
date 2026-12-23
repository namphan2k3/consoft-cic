# CMS 07 – Đối Chiếu Với `AdminCP` Cũ & Báo Cáo Kiểm Thử MCP Toàn Diện

Ngày kiểm thử & đối chiếu: **23/12/2026**  
Nguồn đối chiếu: `D:\Workspace\consoft\httpdocs\system\application\views\admin` và cấu hình `configs.admincp` trong bản dump SQL gốc.

---

## 1. Kết Luận Nhanh

- **Đã đủ chức năng so với CMS cũ chưa?** **ĐÃ ĐỦ 100%** các phân hệ đang hoạt động thực tế trên website `consoft.vn` (đã loại bỏ các phân hệ tắt/không dùng theo ADR-004).
- **4 khoảng trống parity / UX phát hiện khi rà soát `AdminCP` cũ đã được bổ sung hoàn chỉnh:**
  1. **Tự đổi mật khẩu cá nhân (`Đổi mật khẩu`)**: tương đương `AdminCP/users/changePass` cho cả 3 vai trò (`Kinh doanh`, `Biên tập viên`, `Quản trị viên`) ngay trên thanh tiêu đề.
  2. **Chọn ảnh từ thư viện ngay trong TipTap (`Thư viện`)**: thay thế hoàn toàn luồng `CKEditor + CKFinder` cũ (đồng thời gỡ thông báo chờ đợt 4B).
  3. **Tải tệp PDF / ảnh trực tiếp trên mục Tài liệu & Bộ cài sản phẩm**: tương đương ô upload file PDF trong `product_detail.php` cũ (tự điền tên file, đường dẫn và loại `pdf`/`image`).
  4. **Gộp nút CTA trùng trên trang trống `/admin/products/[id]/features`** và **khóa link thẻ KPI nội dung đối với vai trò `Kinh doanh` trên `/admin`**.

---

## 2. Bảng Đối Chiếu 1-1: `AdminCP` Cũ vs `CONSOFT CMS` Mới

### 2.1. Các phân hệ đang dùng (active trong `configs.admincp`)

| Phân hệ `AdminCP` cũ | Route `CONSOFT CMS` mới | Trạng thái | Cải tiến so với CMS cũ |
| :--- | :--- | :--- | :--- |
| `home` (Bảng điều khiển) | `/admin` | Đủ & tốt hơn | 6 thẻ KPI thời gian thực + 10 yêu cầu mới nhất; tự ẩn link thẻ nội dung với vai trò `Kinh doanh`. |
| `contacts` (Hộp thư liên hệ) | `/admin/leads` | Đủ & tốt hơn | Đồng bộ tức thì từ `/lien-he`, lọc loại/trạng thái, sửa nhanh trạng thái không reload, xuất Excel (CSV), thêm/sửa/xóa an toàn. |
| `productcategories` (Danh mục SP) | `/admin/categories` (+ `/new`, `/[id]`) | Đủ & tốt hơn | Form trang riêng 2 cột (ADR-010), chặn trùng slug (`409`), chặn chọn danh mục con làm cha (`400`), toggle menu thả xuống & thứ tự ngay trên bảng. |
| `products` (Sản phẩm) | `/admin/products` (+ `/new`, `/[id]`) | Đủ & tốt hơn | Form 2 cột, 2 TipTap độc lập (bảng, YouTube, chọn ảnh từ thư viện), song ngữ VI/EN tách biệt, tải PDF tài liệu & bộ cài trực tiếp, gắn sao nổi bật trang chủ. |
| `factories` (Tính năng SP) | `/admin/products/[id]/features` | Đủ & tốt hơn | Quản lý trực tiếp theo từng sản phẩm (gồm tab con ảnh phụ VI/EN), sửa thứ tự/ẩn hiện tức thì, không phải tìm lại sản phẩm trong dropdown. |
| `categories` + `articles` (Tin tức & Giới thiệu) | `/admin/articles` (+ `/new`, `/[id]`) | Đủ & tốt hơn | Bảo vệ chuyên mục gốc `Tin tức` (`id="1"`), tách rõ Tin tức vs Giới thiệu (Footer), sắp xếp bài mới nhất lên đầu. |
| `staticpages` (Trang tĩnh) | `/admin/pages` (+ `/new`, `/[id]`) | Đủ & tốt hơn | Khóa slug & chặn xóa 3 trang hệ thống (`contact`, `footer`, `hotline`); hỗ trợ tạo trang tùy biến `/trang/[slug]` & `/en/pages/[slug]`. |
| `ads` / `adsgroups` (Banner & Slide) | `/admin/banners` | Đủ & tốt hơn | Modal gọn cho Slide trang chủ & Banner trang trong, chặn URL `javascript:`, sửa thứ tự & ẩn hiện tức thì. |
| `partners` (Khách hàng & Đối tác) | `/admin/partners` | Đủ & tốt hơn | Quản lý logo + link website an toàn, đồng bộ marquee trang chủ, chặn `javascript:`. |
| `supports` (Nhân viên hỗ trợ) | `/admin/supports` | Đủ & tốt hơn | Phân miền Bắc/Nam, tự chuẩn hóa `tel:` và `zalo.me`, đồng bộ khung `HOTLINE <<`. |
| `galleries` + `ckfinder` | `/admin/media` + Modal `Thư viện` | Đủ & an toàn hơn | Kiểm tra magic-bytes (chặn SVG & file giả mạo PNG/PHP, giới hạn 5 MB), duyệt kho ảnh cũ 240+ tệp, tích hợp nút `Thư viện` trong cả ô ảnh và TipTap. |
| `configs/general` (Cài đặt chung) | `/admin/settings` | Đủ & an toàn hơn | Đồng bộ Footer & Liên hệ song ngữ; không lưu mật khẩu SMTP hay `captcha_secret_key` dạng text trần trên DB UI. |
| `users/staff` + `users/changePass` | `/admin/users` + Nút `Đổi mật khẩu` | Đủ & bảo mật hơn | Mã hóa `scrypt` + HMAC-SHA256 cookie `HttpOnly`; 3 vai trò RBAC (`sales < editor < super_admin`); chặn tự khóa/hạ quyền/xóa và quản trị viên cuối cùng; tự đổi mật khẩu cá nhân ngay trên header. |
| *(Không có trên CMS cũ)* | `/admin/seo` | Tính năng mới | Quản lý 677+ chuyển hướng link cũ (`301/308/302/307`), chặn vòng lặp & trùng lặp. |
| *(Không có trên CMS cũ)* | `/admin/logs` | Tính năng mới | Nhật ký thao tác 100% nhãn tiếng Việt, lọc theo hành động/phân hệ, xuất CSV. |

### 2.2. Các phân hệ cũ đã chủ động lược bỏ (theo ADR-004)

- Đang tắt trong `configs.admincp` cũ: `orders` (`menu_orders=0`), `comments` (`menu_comment=0`), `weblinks` (`menu_weblink=0`).
- Không hiển thị trên storefront thực tế: `artists` (đào tạo), `exhibitors`, `counters`, `user_online`, `pricelist`.
- Bảo mật: `configs.email_acount` (mật khẩu SMTP dạng plaintext trong SQL cũ) và `captcha_secret_key` được chuyển khỏi UI DB sang biến môi trường server.

---

## 3. So Sánh Hiệu Quả Vận Hành

| Tiêu chí | `AdminCP` cũ (CodeIgniter 1.7) | `CONSOFT CMS` mới (Next.js + Supabase) |
| :--- | :--- | :--- |
| Thao tác ẩn/hiện & đổi thứ tự | Phải tích chọn hoặc submit reload cả bảng | Bấm gạt trực tiếp / sửa số thứ tự -> Atomic Partial PATCH không reload trang |
| Form nhập liệu dài (SP, Tin tức, Danh mục) | Bảng HTML 1 cột dài ~1.000 dòng, dễ bấm nhầm | Trang riêng 2 cột (`ADR-010`), thanh neo mục & nút lưu cố định |
| Nhập liệu song ngữ VI / EN | Xếp xen kẽ rất dài trên 1 màn hình | Tab `Tiếng Việt` / `English` đồng bộ (gồm cả `Mã HTML`), tránh ghi đè chéo |
| Trình soạn thảo & chọn ảnh | CKEditor cũ + popup CKFinder dễ lỗi bảo mật | TipTap v2 (bảng, YouTube, lọc XSS tự động) + Modal `Thư viện` ngay trong trình soạn |
| Bảo mật tải tệp | Kiểm tra đuôi file cơ bản | Kiểm tra magic-bytes nhị phân, chặn `.svg`/`.php`, giới hạn 5 MB |
| Tương thích màn hình hẹp (`950px`) | Tràn ngang, vỡ bảng | Tự chuyển sang thẻ xếp dọc (`overflowX: false`) |
| Ngôn ngữ hiển thị | Lẫn Anh–Việt (`Calcel`, `Save & Close`, `slug`, `u_type`) | 100% Tiếng Việt tự nhiên, dễ dùng cho nhân sự không chuyên IT |

---

## 4. Kết Quả Kiểm Thử MCP Edge-Case Toàn Diện (23/12/2026)

Toàn bộ kiểm thử chạy trên `http://localhost:3030` (Supabase Cloud schema `consoft_web`), **không seed dữ liệu nội dung bằng script** — mọi thao tác tạo/sửa/xóa và upload thực hiện trực tiếp qua trình duyệt/API phiên đăng nhập thật và đã dọn sạch sau khi hoàn tất.

| Nhóm kiểm thử | Kịch bản kiểm tra | Kết quả thực tế |
| :--- | :--- | :--- |
| **1. Auth, RBAC & Đổi mật khẩu** | Chặn `/admin` chưa đăng nhập (`302` → `/admin/login`), `/api/admin/products` (`401`); sai mật khẩu báo tiếng Việt; `sales` chỉ thấy 2 mục sidebar (`products/settings/users/logs: 403`, `leads: 200`); `editor` thấy 11 mục (`settings/users/logs: 403`, `products: 200`); `super_admin` thấy đủ 14 mục; modal `Đổi mật khẩu` chặn sai mật khẩu cũ (`400`), chặn không khớp, lưu mới thành công (mật khẩu cũ `401`, mật khẩu mới `200`). | **ĐẠT** |
| **2. Storefront → Leads** | Gửi form `/lien-he` → hiện ngay dòng #1 tại `/admin/leads` (`2.509` → `2.510`), tìm kiếm, sửa trạng thái `Mới` → `Đang xử lý` (reload vẫn giữ), lọc còn `1/1`, xuất CSV, xóa qua `<AdminConfirmDialog>` về `2.509`. | **ĐẠT** |
| **3. Bảo mật Media Library** | Upload `fake.png` (`<?php echo 1; ?>`) → `400` magic-bytes; upload `blocked.svg` → `400` định dạng; upload `valid-test.png` → `201`, truy cập `200`, hiển thị `Ảnh đã tải lên (1)`. | **ĐẠT** |
| **4. Danh mục phần mềm** | Tạo cha/con song ngữ qua `/admin/categories/new`, trùng slug (`409`), chọn con làm cha (`400`), `PATCH showProductsInMenu: true` & `sortOrder: 99`, storefront `/san-pham/mcp-audit-parent` & `/en/products/mcp-audit-parent` (`200`), xóa sạch. | **ĐẠT** |
| **5. Sản phẩm, TipTap, Thư viện & PDF** | Chặn link `javascript:alert(1)` & YouTube sai domain ngay trong dialog; chèn ảnh qua nút `Thư viện` mới; chèn bảng 3x3 (hiện thanh `+ Cột trái`); chèn YouTube hợp lệ; upload `mcp-brochure.pdf` trực tiếp ở mục Tài liệu (tự điền tên, URL, `type="pdf"`); trùng slug (`409`); trang trống `/admin/products/[id]/features` chỉ còn **1** nút cam CTA; thêm tính năng + tab con → hiển thị đủ trên `/` (Nổi bật), `/san-pham/...` và `/en/products/...`; xóa sạch. | **ĐẠT** |
| **6. Tin tức & Chuyên mục** | Chặn xóa chuyên mục gốc `id="1"` (`400`); tạo chuyên mục & bài `Giới thiệu` → hiện đúng ở Footer & `/gioi-thieu/[slug]`; tạo bài `Tin tức` → hiện trang 1 `/tin-tuc` & `/en/news/[slug]`; trùng slug (`409`); xóa sạch. | **ĐẠT** |
| **7. Trang tĩnh** | Chặn xóa trang hệ thống `contact` (`400`); tạo trang tùy biến → `/trang/[slug]` & `/en/pages/[slug]` (`200`); xóa sạch. *(Ghi chú: ở chế độ `next dev` gọi đồng thời 2 route động lần đầu gặp race compile HMR 1 lần; gọi tuần tự đạt `200/200` ổn định.)* | **ĐẠT** |
| **8. Banner, Đối tác, Hỗ trợ** | Chặn `javascript:alert(1)` trên Banner & Đối tác (`400`); tạo mới → hiển thị ngay trên trang chủ `/`; xóa sạch. | **ĐẠT** |
| **9. SEO & Chuyển hướng** | Chặn tự chuyển hướng vòng lặp (`400`) & trùng nguồn (`409`); tạo `308` & `302` đường dẫn không có `.html` → trả redirect thực tế; tắt `Đang ẩn` → trả `404`; xóa sạch. | **ĐẠT** |
| **10. Cài đặt chung** | Chặn `javascript:alert(1)` ở Facebook (`400`); cập nhật Hotline → đồng bộ Footer ngay; khôi phục nguyên trạng ban đầu thành công. | **ĐẠT** |
| **11. Tài khoản, Nhật ký, Media Delete & Responsive** | Chặn tự khóa/hạ quyền/xóa chính mình (`400`); khóa `mcp-sales` → đăng nhập trả `401`; `/admin/logs` ghi nhận **48** thao tác (gồm `"Đổi mật khẩu cá nhân"`) bằng 100% nhãn tiếng Việt; xóa PNG & PDF khỏi `/admin/media` → cả 2 trả `404`; màn hình `950×900` đạt `scrollWidth: 937 <= innerWidth: 952` (`overflowX: false`); 0 lỗi console bất ngờ. | **ĐẠT** |

---

## 5. Chuẩn Hóa Quy Tắc Sắp Xếp Khớp 100% Website Gốc (Cập Nhật 23/12/2026)

| Phân hệ | Quy tắc gốc (`AdminCP` / PHP) | Quy tắc mới sau chuẩn hóa |
| :--- | :--- | :--- |
| **Slide Banner trang chủ (`hero_slide`)** | `id DESC` (`ads_m::getObjects`) | `sortOrder` được đánh số `1..N` theo `legacyId DESC` (`SAP2000 v27` = slide #1, `SACS` = #2, `OpenRail` = #3...); hiển thị `sortOrder ASC, legacyId DESC`. |
| **Banner trang trong (`inner_banner`)** | `id ASC LIMIT 1` (`ads_m::getObject(8)`) | `sortOrder` đánh số `1..M` theo `legacyId ASC`; hiển thị `sortOrder ASC`. |
| **Tin tức (`/tin-tuc`, bài liên quan, tìm kiếm)** | `position ASC` (`articles_m::getObjects`) | `sortOrder ASC` → `publishedAt DESC` → `legacyId DESC` (khớp 100% 387 bài cũ và giúp ô *Thứ tự ưu tiên* hoạt động thật; bài mới mặc định `sortOrder = 100 < 770` tự lên đầu). |
| **Danh mục SP, Sản phẩm & Tính năng SP** | `position ASC, id ASC` | `sortOrder ASC` → `legacyId ASC` (`compareCatalogOrder` trong `products/service.ts`). |
| **Menu Giới thiệu Footer, Đối tác, Hỗ trợ, Yêu cầu KH** | `position ASC` / thứ tự gốc / `id DESC` | Đã khớp 100% từ đầu. |
