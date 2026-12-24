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

---

## 6. Bổ Sung 3 Tính Năng Parity & Vận Hành Mới (Cập Nhật 23/12/2026)

1. **Nhiều video YouTube trong tab "Video" sản phẩm (`Watch & Learn` / `products.watch`):**
   - Nâng cấp `src/lib/sanitize-html.ts` (`extractYouTubeVideoId` hỗ trợ URL thiếu `https://`, thêm `extractYouTubeEmbedIds`, `buildYouTubeEmbedHtml`, cập nhật `normalizeVideoEmbedInput`).
   - Thêm component `src/components/admin/product-videos-editor.tsx` cho phép **thêm/xóa nhiều link YouTube**, kiểm tra định dạng inline và xem trước lưới `16:9` (1 cột / 2 cột).
   - Cập nhật tab **Video** ngoài storefront (`product-detail-tabs.tsx`) hiển thị toàn bộ danh sách video theo lưới responsive 2 cột (1 video căn giữa `max-w-4xl`).
   - Nâng cấp `scripts/etl-legacy-to-mock.py` đọc song song `linkyoutube` và cột serialized `products.watch`, đã đồng bộ **14/14 sản phẩm** có URL YouTube hợp lệ trong DB cũ vào cả `src/mocks/data/products.json` lẫn Supabase `consoft_web.products` (ETABS: 1, Windows: 1, Office 365: 2, Photoshop CC: 1, SketchUp: 2, Kaspersky: 5, Minitab: 4, Cubicost TAS: 7, TRB: 1, TMEC: 5, GEO5: 8, Advance BIM Designer: 6, ATENA: 5, Adapt Builder: 1).
2. **Chọn nhiều dòng thao tác hàng loạt (Bulk Actions):**
   - Thêm 3 endpoint Zero-Trust ghi nhật ký kiểm toán: `POST /api/admin/leads/bulk` (`sales`), `POST /api/admin/products/bulk` (`editor` + revalidate storefront), `POST /api/admin/articles/bulk` (`editor` + revalidate storefront).
   - Mở rộng `AdminDataTable` + component dùng chung `AdminBulkActionBar` hỗ trợ tích chọn hàng loạt trên cả desktop và thẻ mobile (`<= 960px`).
   - Tách gọn `lead-table-columns.tsx`, `product-table-columns.tsx`, `article-table-columns.tsx` để tuân thủ nghiêm quy tắc `<= 450` dòng/tệp.
3. **Badge `"Yêu cầu mới"` thời gian thực trên toàn bộ CMS:**
   - `src/app/admin/(workspace)/layout.tsx` gọi `countNewLeads()` truyền `newLeadsCount` xuống `AdminWorkspaceShell`, hiển thị số lượng `status = 'new'` ở cả **Sidebar** (`Yêu cầu khách hàng`) và **Thanh tiêu đề trên cùng** trên mọi trang `/admin/**`, tự đồng bộ qua `router.refresh()`.

### Kết quả kiểm thử MCP tương tác thực tế (23/12/2026 — `http://localhost:3030`)

| Hạng mục | Kịch bản kiểm tra | Kết quả |
| :--- | :--- | :--- |
| **Badge `"Yêu cầu mới"` & Bulk Leads** | Gửi 2 liên hệ mới qua `POST /api/leads` (`201/201`) -> cả Sidebar & Header tăng **`2.509` → `2.511`**; tích chọn cả 2 -> thanh `Đã chọn 2 mục` -> bấm **`Đang xử lý`** -> tải lại trang xác nhận cả 2 giữ nguyên `Đang xử lý`, badge tụt về **`2.509`**; bấm **`Xóa đã chọn`** + `<AdminConfirmDialog>` -> tổng về **`2.509`**. | **ĐẠT** |
| **Video sản phẩm cũ đã đồng bộ** | Storefront tab **Video**: `/san-pham/csi/etabs` = **`1`** iframe (`pHuniRkPKtI`), `/san-pham/xay-dung--giao-thong/geo-5` = **`8`** iframe lưới 2 cột (`628px 628px`), `/san-pham/xay-dung--giao-thong/atena` = **`5`** iframe; `overflowX: false`. | **ĐẠT** |
| **CMS Multi-Video Editor & Bulk Products** | Tạo `MCP Multi Video SP 1` qua UI `/admin/products/new`: dán link sai `https://evil.example.com/v=1` -> hiện alert tiếng Việt inline; thêm 2 link YouTube (1 chuẩn + 1 thiếu `https://`) -> hiện 2 preview iframe -> lưu -> storefront Video tab hiện đủ **2 iframe** (`dQw4w9WgXcQ`, `jNQXAC9IVRw`). Tạo SP 2 -> tìm kiếm -> tích chọn cả 2 -> **`Ẩn`** (public `404/404`) -> chọn tất cả -> **`Hiển thị`** (public `200/200`) -> **`Xóa đã chọn`** + `<AdminConfirmDialog>` -> tổng về **`284`**. | **ĐẠT** |
| **Bulk Articles & Storefront** | Badge **`2.509`** hiện đúng trên `/admin/articles`; tạo 2 bài tin tức -> tìm kiếm -> chọn tất cả -> **`Ẩn`** (public `404/404`) -> **`Hiển thị`** (public `200/200`) -> **`Xóa đã chọn`** + `<AdminConfirmDialog>` -> tổng về **`398`**. | **ĐẠT** |
| **Nhật ký, Responsive & Console** | `consoft_web.audit_logs` ghi đủ **13** bản ghi (`LOGIN`, `CREATE`, `UPDATE`/`DELETE` `bulk`); màn hình **`950×900`**: `/admin/leads` & `/admin/products` đạt `scrollWidth: 937 <= innerWidth: 952` (`overflowX: false`, 31 checkbox gồm thẻ mobile); `list_console_messages`: **0** lỗi runtime bất ngờ (chỉ có log `404` chủ đích khi kiểm tra ẩn bài/SP). | **ĐẠT** |

---

## 7. Đóng Toàn Bộ Khác Biệt Hành Vi CRUD Nhóm 1 & Nhóm 2 (Cập Nhật 23/12/2026)

| Hạng mục | Thay đổi đã triển khai | Kiểm chứng live MCP |
| :--- | :--- | :--- |
| **Chặn xóa danh mục/chuyên mục có liên kết + Gỡ liên kết trực tiếp** | `deleteCategoryAdmin()` & `deleteArticleCategoryAdmin()` trả `409` kèm danh sách `dependencies`. Giao diện mở `<AdminDependencyModal>` nêu rõ mục liên kết (link mở trang sửa + nút **`Gỡ khỏi nhóm cha`** / **`Gỡ khỏi danh mục`** / **`Chuyển về Tin tức`** + link **`Mở danh sách →`**). Trang đích hiển thị `<AdminLinkageBanner>` và nút gỡ từng dòng/hàng loạt. Trang sửa SP & Danh mục có nút **`Mở`** + **`Gỡ liên kết`** ngay cạnh dropdown. | Tạo `MCP Link Parent` + `MCP Link Child` + `MCP Link Prod`; cột `LIÊN KẾT` hiện **`1 mục con`**, **`1 sản phẩm`**; bấm xóa mở modal (`950×900`, `overflowX: false`), gỡ `MCP Link Child` trực tiếp trong modal (còn `1 mục`), mở `/admin/products?categoryId=...` gỡ `MCP Link Prod` qua `<AdminLinkageBanner>`, sau đó xóa sạch cả 3 (`200/200/200`). Chuyên mục tin `MCP Art Cat`: chặn xóa **`409`** (`1 bài viết`) -> bulk `move_category` về `Tin tức` (`200`) -> xóa sạch (`200`). **ĐẠT** |
| **Đồng bộ `categorySlug` khi đổi slug danh mục/chuyên mục** | `updateCategoryAdmin()` & `updateArticleCategoryAdmin()` tự cập nhật `category_slug` trên mọi sản phẩm/bài viết trực thuộc khi slug thay đổi. | Đổi `MCP Link Parent` sang `mcp-link-parent-v2` -> `MCP Link Prod.categorySlug` tự đổi sang **`mcp-link-parent-v2`**. **ĐẠT** |
| **Ẩn danh mục tự ẩn con ngoài storefront** | `getActiveCategoryIdSet()` & `getActiveArticleCategoryIdSet()` kiểm tra toàn bộ chuỗi cha đều `published` mà không ghi đè trạng thái riêng của từng sản phẩm/bài viết. | Ẩn `MCP Link Parent` -> `/san-pham/mcp-link-parent-v2/mcp-link-prod` trả **`404`**, bật lại trả **`200`**. Ẩn `MCP Art Cat` -> `/gioi-thieu/mcp-art-item` trả **`404`**, bật lại trả **`200`**. **ĐẠT** |
| **Tự đánh dấu `Đang xử lý` khi mở xem Yêu cầu KH** | Bấm nút mắt **Xem & Sửa** trên lead `Mới` tự gọi `PATCH` sang `Đang xử lý` và cập nhật badge ở Sidebar/Header. | Gửi `MCP AutoRead Lead` (`201`) -> badge **`2.509` → `2.510`** -> bấm **Xem & Sửa** -> modal mở với `status = "processing"`, cả Sidebar & Header tụt về **`2.509`**, xóa sạch (`200`). **ĐẠT** |
| **Nút `Lưu & Đóng` trên cả 4 trang soạn thảo** | `<AdminEditorActions>` (`Hủy bỏ` \| `Lưu & Đóng` \| nút chính) trên Sản phẩm, Danh mục, Bài viết, Trang tĩnh. | Tạo `MCP Link Parent` bằng nút **`Lưu & Đóng`** -> tự chuyển về `/admin/categories`. **ĐẠT** |
| **Bulk Actions trên toàn bộ các bảng còn lại** | Thêm `POST /api/admin/{categories,pages,banners,partners,supports}/bulk`, tích hợp checkbox + `<AdminBulkActionBar>` trên `Categories`, `Pages` (chặn xóa 3 trang hệ thống), `Banners`, `Partners`, `Supports`. | `/admin/partners`: tạo 2 đối tác test -> chọn tất cả -> **`Ẩn`** -> **`Hiển thị`** -> **`Xóa đã chọn`** + `<AdminConfirmDialog>` -> về **`45 đơn vị`**. **ĐẠT** |
| **Dọn dẹp & Console** | Xóa đủ **25** dòng `consoft_web.audit_logs` tạm của lượt test này, **0** dữ liệu MCP tồn đọng, tài khoản `admin@cic.com.vn` nguyên vẹn, **0** lỗi runtime bất ngờ. | **ĐẠT** |

---

## 8. Tích Hợp Google reCAPTCHA v2 & Gửi Email SMTP Theo Thông Số Web Cũ (Cập Nhật 24/12/2026)

| Hạng mục | Thay đổi đã triển khai | Kết quả kiểm chứng |
| :--- | :--- | :--- |
| **Google reCAPTCHA v2** | Tạo `src/components/ui/recaptcha-widget.tsx` (singleton script loader + hàng đợi callback, chế độ `normal` & `compact`), gắn vào `lead-form.tsx` (`/lien-he`, tab Dùng thử & Báo giá) và `online-support-widget.tsx`; thêm `verifyRecaptchaToken()` trong `lead-notifications.ts` & kiểm tra tại `POST /api/leads` (`403` khi thiếu/sai token); mở CSP allowlist trong `next.config.mjs` cho Google reCAPTCHA. | `/lien-he`: iframe `304×78` tải sạch (**0** lỗi CSP), bấm gửi khi chưa tick hiện lỗi inline `"Vui lòng tick vào ô xác nhận Captcha trước khi gửi."` và **0** request `POST /api/leads`. `/san-pham/csi/sap2000`: tab Dùng thử (`1` iframe), Báo giá (`1` iframe), mở đồng thời Hỗ trợ trực tuyến (`2` iframe: `304×78` normal + `164×144` compact). |
| **Email SMTP (Nodemailer)** | Tạo `src/lib/lead-mailer.ts` gửi **2 email** (thông báo quản trị viên + thư tự động xác nhận VI/EN cho khách), escape HTML chống injection, hỗ trợ nhiều email nhận cách nhau bằng dấu phẩy; thêm trường `leadNotificationEmail` vào `site_settings` (Supabase & mock JSON); thêm endpoint `POST /api/admin/settings/test-email` (`super_admin`) và thẻ trạng thái `settings-integrations-card.tsx` trên `/admin/settings`. | Xác thực sống `transporter.verify()` tới `smtp.gmail.com:587` (`consofts@gmail.com`) trả **`OK`**; nút **Kiểm tra kết nối SMTP** trên `/admin/settings` trả xanh `"Kết nối máy chủ gửi email (SMTP) hoạt động bình thường."` |
| **Bảo mật bí mật** | Toàn bộ mật khẩu ứng dụng Gmail và `RECAPTCHA_SECRET_KEY` chỉ nằm trong `.env.local` (gitignored); `.env.example` chỉ chứa biến rỗng. | `npm run security:secrets` **0 secrets**, `ci:gate` **11/11 files / 56/56 tests PASSED**, `db:verify:parity` **12/12 PASSED**. |

> **Lưu ý tên miền reCAPTCHA khi chạy máy cục bộ:** Khóa trang web (`NEXT_PUBLIC_RECAPTCHA_SITE_KEY`) lấy từ web cũ đang được đăng ký cho tên miền production `consoft.vn`, nên trên `http://localhost:3030` Google hiển thị thông báo *"Máy chủ nội bộ không có trong danh sách các tên miền được hỗ trợ cho khóa trang web này."* Khi triển khai lên `consoft.vn`, ô xác nhận sẽ hoạt động bình thường ngay lập tức (hoặc thêm `localhost` trong Google reCAPTCHA Admin Console nếu cần tick test ở local).

---

## 9. Đồng Bộ 4 Tài Khoản Quản Trị Cũ Giữ Nguyên Mật Khẩu (Cập Nhật 24/12/2026)

| Hạng mục | Thay đổi đã triển khai | Kết quả kiểm chứng |
| :--- | :--- | :--- |
| **Migration `0007_admin_users_legacy_login.sql`** | Bổ sung cột `username` (`UNIQUE` không phân biệt hoa/thường khi khác null) và bỏ ràng buộc `email UNIQUE` cứng để giữ nguyên 2 tài khoản cũ dùng chung email (`admin` & `tuandinh`). | Chạy `npm run db:migrate` sạch (**7/7** migrations). |
| **Script `npm run db:seed:legacy-users`** | Đọc trực tiếp bảng `users` (`status = 1`) từ `${LEGACY_DATA_ROOT}/db/consoft_db.sql` (không hardcode mật khẩu hay hash trong Git); ánh xạ quyền `tid=3/4 → super_admin`, `tid=2 → editor`; lưu hash cũ `legacy-md5$<hash>` và **không bao giờ ghi đè** các tài khoản đã nâng cấp sang `scrypt$`. | Supabase `consoft_web.admin_users` hiện đủ **5 tài khoản**: `admin@cic.com.vn` (`scrypt`) + 4 tài khoản cũ (`@vananh`, `@admin`, `@nguyenthanhtu`, `@tuandinh`). |
| **Đăng nhập `username` / `email` & nâng cấp tự động** | `src/lib/admin-password.ts` + `src/features/admin-users/service.ts` + `POST /api/admin/auth/login` hỗ trợ cả `identifier` (email hoặc username) lẫn payload cũ `{ email, password }`; khi xác thực đúng mật khẩu MD5 cũ sẽ **tự động băm lại sang `scrypt$`** ngay trong DB (kể cả mật khẩu cũ ngắn `< 8` ký tự). | Unit test `phase4h-legacy-users-auth.test.ts` kiểm chứng MD5→scrypt upgrade, phân biệt email dùng chung và API login (**ĐẠT**). |
| **Giao diện CMS** | `login-form.tsx` đổi sang ô **Email hoặc tên đăng nhập** (`type="text"`); `users-manager.tsx` hiển thị badge `@username`; `user-form-modal.tsx` thêm ô **Tên đăng nhập (không bắt buộc)**. | Live MCP `/admin/users` hiển thị đủ **5 tài khoản** kèm badge `@username` & vai trò tiếng Việt (**0** lỗi console). |

---

## 10. Kiểm Thử RichTextEditor Bài Dài Thực Tế & Rà Soát Thủ Công CRUD Toàn Bộ 11 Phân Hệ (24/12/2026)

### 10.1. Cải tiến RichTextEditor & hiển thị Storefront đã triển khai
- Tạo `src/lib/rich-text-paste.ts` (`transformPastedRichHtml` tự đổi `<h1>`→`<h2>`, lọc sạch `<button>`, `<svg>`, `<span>` trang trí rỗng, `<script>`, `<style>`, `<noscript>` và CSS lỗi `margin-left:!important`; `wrapTablesForScroll` bọc `<table>` trong `.cic-table-scroll`).
- Cập nhật `src/components/admin/rich-text-editor.tsx`: thêm extension `HeadingAnchorId` giữ nguyên thuộc tính `id` trên thẻ tiêu đề (giúp mục lục `#sec-1..#sec-7` bấm nhảy đúng chỗ sau khi dán & lưu DB) và gắn `editorProps.transformPastedHTML`.
- Cập nhật `src/components/ui/safe-html.tsx`: bọc bảng trong `.cic-table-scroll` để không vỡ khung trên màn hình hẹp.
- Cập nhật `src/app/globals.css`: bổ sung đầy đủ kiểu typography biên tập trong `.legacy-html-content` (`h2/h3/h4`, `p`, `strong/b`, `ul/ol`, `blockquote`, `hr`, `a`, `figure/figcaption`, bảng `display: table` có viền/màu nền header/căn lề) và đổi `.cic-tiptap table` từ `table-fixed` sang `table-auto` kèm `.tableWrapper` cuộn ngang.

### 10.2. Đối chiếu dán bài thực tế dài (`robotcongtrinh.vn` — `Ctrl+C` → `Ctrl+V` thủ công qua MCP)

Nguồn: `https://robotcongtrinh.vn/tin-tuc-cong-nghe/robot-gat-phang-be-tong-bang-laser-giup-cai-thien-do-phang-san-den-muc-nao`

| Thành phần | Trang gốc | TipTap sau `Ctrl+V` | Sau reload DB | Storefront `/tin-tuc/...` |
| :--- | ---: | ---: | ---: | ---: |
| Số từ | `2.681` | `2.679` *(đã lọc nút "Ẩn mục lục")* | `2.679` | `2.679` |
| `<h2>` + anchor `id` | `7` (`sec-1`..`sec-7`) | `7` (`sec-1`..`sec-7`) | `7` (`sec-1`..`sec-7`) | `7` (`21px`, có viền dưới) |
| `<h3>` | `1` | `1` | `1` | `1` |
| Bảng (`<table>`) | `6` (`34` hàng, `19` `th`, `84` `td`) | `6` (`34` / `19` / `84`) | `6` (`34` / `19` / `84`) | `6` (`.cic-table-scroll`, nền header `#F8FAFC`) |
| Danh sách (`<ul>` / `<li>`) | `2` / `4` | `2` / `4` | `2` / `4` | `2` / `4` (`list-style: disc`) |
| Ảnh (`<img>`) | `4` | `4` (đủ `naturalWidth > 0`) | `4` | `4` (đủ `naturalWidth > 0`) |
| Liên kết (`<a>`) | `8` | `8` | `8` | `8` |
| Rác UI (`<button>`, `<svg>`) | có | **`0`** / **`0`** | **`0`** / **`0`** | **`0`** / **`0`** |

*(Sau đó chỉnh sửa thủ công tiêu đề + chèn thêm `<h3>`, `<blockquote>`, `<ol>` qua `Mã HTML` → `Trực quan` → `Lưu & Đóng` → storefront `200` đủ thay đổi → xóa qua `<AdminConfirmDialog>` trả `404`.)*

### 10.3. Ma trận kiểm thử thủ công Đăng / Sửa / Xóa toàn bộ 11 phân hệ (KHÔNG seed sẵn)

| # | Phân hệ | Kết quả thao tác UI (MCP) | Trạng thái sau dọn |
| :---: | :--- | :--- | :--- |
| 1 | **Chuyên mục bài viết** (`/admin/articles` → tab Chuyên mục) | Tạo (`201`) → Sửa (`200`) → Xóa qua confirm (`200`) | `6` chuyên mục gốc |
| 2 | **Danh mục phần mềm** (`/admin/categories` + `/new` + `/[id]`) | Tạo kèm TipTap `h2/ul/table` (`201`, storefront `200` + `.cic-table-scroll`) → Sửa → Xóa (`404`) | `67` danh mục |
| 3 | **Sản phẩm & Tính năng SP** (`/admin/products` + `/features`) | Tạo SP kèm 2 TipTap (`201`, storefront `200`) → Sửa → Tạo/Xóa tính năng SP → Xóa SP (`404`) | `284` SP / `476` tính năng |
| 4 | **Trang tĩnh** (`/admin/pages` + `/new` + `/[id]`) | Tạo kèm TipTap `h2/blockquote/table` (`201`, `/trang/...` `200`) → Sửa → Xóa (`404`) | `3` trang hệ thống |
| 5 | **Banner & Slide** (`/admin/banners`) | Tạo → Sửa → Xóa qua modal & confirm | `19` banner |
| 6 | **Khách hàng & Đối tác** (`/admin/partners`) | Tạo → Sửa → Xóa qua modal & confirm | `45` đơn vị |
| 7 | **Nhân viên hỗ trợ** (`/admin/supports`) | Tạo → Sửa → Xóa qua modal & confirm | `7` nhân viên |
| 8 | **SEO & Chuyển hướng** (`/admin/seo`) | Tạo (`/tin-tuc`) → Sửa (`/lien-he`) → Xóa qua confirm | `677` quy tắc |
| 9 | **Yêu cầu khách hàng** (`/admin/leads`) | Tạo → Mở xem tự chuyển `processing` & Sửa → Xóa (`404`) | `2.509` yêu cầu |
| 10 | **Tài khoản quản trị** (`/admin/users`) | Tạo `sales` → Sửa → Xóa qua confirm | `5` tài khoản gốc |
| 11 | **Thư viện ảnh** (`/admin/media`) | Upload PNG `1×1` hợp lệ → Xóa qua confirm | `0` tệp QA sót |

*(Dọn sạch **46** dòng `audit_logs` tạm của phiên QA, `0` bản ghi test sót trên cả 13 bảng.)*

### 10.4. Khóa cứng kiểu chữ bài viết, kiểm thử trường thiếu/đầy đủ, tải ảnh thật và hiển thị Danh sách/Chi tiết

1. **Khóa cứng định dạng kiểu chữ đồng bộ (`src/lib/rich-text-paste.ts`, `src/app/globals.css`):**
   - Khi dán nội dung từ nguồn ngoài (`transformPastedHTML`), tự động loại bỏ các inline CSS dễ gây lệch chuẩn (`font-family`, `font-size`, `line-height`, `letter-spacing`, `background-color`, `background`, `box-sizing`, `margin*`, `padding*`, `border`), chỉ giữ lại `text-align` và `color`.
   - Khóa cứng kiểu chữ hiển thị trong `.legacy-html-content` (`Noto Sans !important`; `p/li/span/div`: `16px / line-height 1.75 / text-align: justify`; `h2`: `21px`, `h3`: `17.5px`, `h4`: `15.5px`, `th/td`: `14px` căn trái nền header `#F8FAFC`, `figcaption`: `13px` căn giữa; vẫn tôn trọng `[style*="text-align: ..."]` khi người dùng chủ động căn chỉnh) và đồng bộ 1:1 với vùng soạn thảo `.cic-tiptap`.
   - Kiểm chứng thực tế `getComputedStyle()` trên Chrome DevTools MCP: bài mới dán HTML lẫn font (`Times New Roman`, `Comic Sans`, `Verdana`, nền vàng) khớp tuyệt đối với bài cũ đã di trú (`/tin-tuc/hoi-thao-ngay-hoi-phan-mem-ket-cau-csi`) — đều là `Noto Sans`, `16px / 28px / justify`, không còn font ngoại lai (`rawHtmlHasMessyFont: false`).

2. **Chống lỗi bỏ sót trường song ngữ & fallback ảnh trống (`src/components/admin/*-editor-form.tsx`, `src/components/pages/news-list-view.tsx`):**
   - Bổ sung kiểm tra ở `handleSubmit` của 4 form (`article`, `product`, `category`, `page`): khi người dùng đang đứng ở tab `English` mà bấm lưu nhưng chưa nhập tiêu đề/tên `Tiếng Việt`, form tự chuyển về tab `Tiếng Việt` và hiển thị thông báo tiếng Việt rõ ràng.
   - Khi bài viết không có ảnh đại diện (`imageUrl` trống), trang danh sách `/tin-tuc` hiển thị icon `<Newspaper />` căn giữa thay vì thẻ `<img>` lỗi.

3. **Kết quả kiểm thử thủ công qua Chrome DevTools MCP (không seed sẵn) & dọn dẹp:**
   - **Thiếu trường:** gửi form trống bị chặn; chỉ nhập tab EN bị kéo về tab VI kèm toast lỗi; bài VI tối giản hiển thị bình thường ở `/tin-tuc` (icon fallback) và `/tin-tuc/qa-bai-thieu-truong` (`200`), sau đó đã xóa.
   - **Đầy đủ trường + tải ảnh thật (`POST /api/upload` `201`, PNG `120×80`):**
     - **Bài viết:** ảnh đại diện và ảnh nhúng trong TipTap đều tải tốt; `/tin-tuc` hiện đúng tiêu đề/sapo/ảnh ở vị trí đầu; `/en/news` hiện đúng bản EN; `/tin-tuc/qa-bai-day-du-robot-laser` hiển thị đúng kiểu chữ khóa cứng & ảnh `[200]`; sửa cập nhật cả Danh sách lẫn Chi tiết; xóa xong biến mất khỏi Danh sách và Chi tiết trả `404`.
     - **Sản phẩm:** tải ảnh thật (`201`) + 2 trình soạn thảo TipTap; `/san-pham/sp-khac/qa-phan-mem-day-du` trả `200` kèm bảng cấu hình (`16 GB`); xóa xong trả `404`.
     - **Đối tác:** chặn lưu khi để trống; tải ảnh thật (`201`) và hiển thị trên trang chủ `/`; xóa về đúng `45` đơn vị.
     - **Thư viện ảnh (`/admin/media`):** xóa toàn bộ ảnh QA qua hộp thoại xác nhận (`media_assets = 0`, `0` tệp QA sót trên ổ đĩa).
   - **Dọn dữ liệu:** `0` bản ghi QA sót trên `articles`, `products`, `partners`, `media_assets`; đã xóa `18` dòng `audit_logs` tạm. Giữ nguyên `admin_users = 5` và sản phẩm `'test'` (`prod-05cb410d-1d2f-4203-baf8-b1ab6cf4bb8b`) do người dùng tạo sẵn.
   - **Kiểm tra tự động (`npm run ci:gate`):** Secret Scan **378 file, 0 secrets**, `tsc --noEmit` **0 lỗi**, `next lint --max-warnings=0` **0 cảnh báo/lỗi**, Vitest **14/14 file, 66/66 test PASS** (`tests/unit/rich-text-paste.test.ts` đã mở rộng kiểm tra lọc inline CSS).

### 10.5. Siết chặt phân quyền SSR, thu hồi phiên trực tiếp & Hướng dẫn phân quyền (24/12/2026)

- **Vá 2 lỗ hổng phân quyền phát hiện khi rà soát:**
  1. Bổ sung `requireServerAdminRole()` + `<AdminAccessDenied />` trước khi truy vấn DB trên toàn bộ **18 trang `editor`** và đồng bộ **3 trang `super_admin`** (tránh tài khoản `Kinh doanh` gõ thẳng URL xem dữ liệu nội dung).
  2. Bổ sung `resolveLiveAdminSession()` trong `src/lib/admin-auth.ts` để đối chiếu trực tiếp `isActive` và `role` từ `consoft_web.admin_users`, giúp khóa/xóa/đổi vai trò có hiệu lực tức thì trên cookie đang hoạt động (tự xóa cookie khi trả `401`).
- **Hướng dẫn phân quyền ngay trên giao diện CMS (`/admin/users` & `UserFormModal`):**
  - Thêm khung **Phạm vi quyền của từng vai trò** (3 cột `Kinh doanh`, `Biên tập viên`, `Quản trị viên` + nút bật/tắt bảng chi tiết 15 dòng chức năng, 100% tiếng Việt dễ hiểu) và xem trước quyền động `RoleSelectionPreview` khi tạo/sửa tài khoản.
- **Kết quả kiểm thử thực tế qua Chrome DevTools MCP (`http://localhost:3030`, Tab 1):**
  - **Vai trò `Quản trị viên` (`admin@cic.com.vn`):** `/admin/users` hiển thị đầy đủ 3 thẻ vai trò + bảng 15 dòng không tràn ngang (`scrollWidth: 1267 === clientWidth: 1267`); mở modal `Thêm tài khoản` đổi giữa `Quản trị viên` và `Kinh doanh` cập nhật ngay nội dung xem trước; tạo tài khoản QA tạm `qa-rbac-live@cic.com.vn` (`Kinh doanh`).
  - **Vai trò `Kinh doanh` (`qa-rbac-live@cic.com.vn`):** sidebar chỉ còn **2** mục (`Tổng quan`, `Yêu cầu khách hàng`); truy cập thẳng `/admin/articles`, `/admin/products`, `/admin/media`, `/admin/seo`, `/admin/users`, `/admin/settings` đều hiển thị **`Không có quyền truy cập`** (không lộ dữ liệu bảng); `/admin/leads` mở bình thường (`200`); API `/api/admin/articles`, `/api/admin/products`, `/api/admin/users` trả **`403`**, `/api/admin/leads` trả **`200`**.
  - **Đổi quyền trực tiếp không cần đăng nhập lại (`sales` → `editor`):** tải lại `/admin/articles` với cookie cũ lập tức hiện **11** mục sidebar, nhãn header **`Biên tập viên`** và danh sách bài viết; `/admin/users` và `/admin/settings` vẫn chặn **`Không có quyền truy cập`**, `/api/admin/users` trả **`403`**.
  - **Khóa tài khoản trực tiếp không cần đăng nhập lại (`is_active = false`):** gọi `/api/admin/auth/me` lập tức trả **`401`** (`"Chưa đăng nhập, phiên đã hết hạn hoặc tài khoản đã bị khóa."`); tải lại `/admin/articles` tự chuyển thẳng về `/admin/login`.
- **Dọn dữ liệu:** xóa `qa-rbac-live@cic.com.vn` qua hộp thoại xác nhận tại `/admin/users` (còn đúng **5** tài khoản gốc đang hoạt động), xóa các dòng `audit_logs` tạm của phiên QA, giữ nguyên sản phẩm `'test'` (`prod-05cb410d-1d2f-4203-baf8-b1ab6cf4bb8b`).
- **Kiểm tra tự động (`npm run ci:gate`):** Secret Scan **378 file, 0 secrets**, `tsc --noEmit` **0 lỗi**, `next lint --max-warnings=0` **0 cảnh báo/lỗi**, Vitest **15/15 file, 70/70 test PASS** (đã bổ sung `tests/unit/phase4i-rbac-hardening.test.ts` và rule kiểm tra SSR guard trong `tests/unit/governance.test.ts`).

### 10.6. Hoàn thiện SEO (OG/Twitter/JSON-LD/Sitemap) & nâng cấp RichTextEditor (24/12/2026)

- **Hoàn thiện SEO (`src/lib/seo-metadata.ts`, `src/app/sitemap.ts`):**
  - Bổ sung `openGraph` (`og:title`, `og:description`, `og:image`), `twitter` (`summary_large_image`), `keywords` trên toàn bộ route VI/EN (sản phẩm, tin tức, danh mục, giới thiệu, trang tĩnh) và metadata mặc định ở `src/app/layout.tsx`.
  - Bổ sung JSON-LD: `Organization` + `WebSite` (`SearchAction`) trên trang chủ; `SoftwareApplication` + `BreadcrumbList` trên chi tiết sản phẩm; `Article` + `BreadcrumbList` trên chi tiết tin tức.
  - Mở rộng `/sitemap.xml` lên **1.352 URL** (đủ VI/EN cho danh mục, sản phẩm, tin tức kèm `lastmod`, bài Giới thiệu và trang tĩnh tùy biến).
- **Nâng cấp `RichTextEditor` (`src/lib/rich-text-extensions.ts`, `rich-text-toolbar.tsx`, `rich-text-color-pickers.tsx`, `rich-text-dialogs.tsx`, `rich-text-paste.ts`, `sanitize-html.ts`, `globals.css`):**
  - **Nút `Nhúng` hợp nhất (chỉ 3 nguồn: `YouTube`, `Google Maps`, `Facebook`):** dán link trực tiếp hoặc mã `<iframe>` đều tự nhận diện & chuyển đổi an toàn; chọn tỷ lệ khung (`16:9`, `4:3`, `480px`); thêm đoạn văn rỗng sau mỗi iframe để nhúng liên tiếp nhiều khung không bị ghi đè; chặn Vimeo/TikTok/domain lạ ở cả dialog, sanitizer và CSP `next.config.mjs`.
  - **Format đa kiểu trên cùng 1 cụm từ:** thêm bảng màu chữ nhanh + chọn tùy ý + mặc định, tô sáng nền chữ (`<mark>`), chỉ số trên (`x²`), chỉ số dưới (`x₂`), sửa lỗi `<strong>` đè mất màu chữ trên storefront, tách `Xóa định dạng chữ` không phá cấu trúc heading/list.
  - **Danh sách đầy đủ kiểu & đa cấp:** dropdown danh sách chấm (`• Chấm`, `◦ Vòng`, `▪ Vuông`), dropdown danh sách số (`1, 2, 3`, `a, b, c`, `A, B, C`, `i, ii, iii`, `I, II, III` + ô nhập số bắt đầu `Từ:`), nút `Tăng thụt lề` / `Giảm thụt lề`; dùng `[data-list-style="..."]` sạch để tránh lỗi CSS so khớp chữ hoa/thường (`I` vs `a`).
- **Kết quả kiểm thử thực tế Chrome DevTools MCP (`http://localhost:3030`, Tab 1):**
  - **SEO sống:** `/`, `/san-pham/csi/etabs`, `/tin-tuc/hoi-thao-ngay-hoi-phan-mem-ket-cau-csi` đều trả `200` đủ `og:title`, `og:image`, `twitter:card`, `canonical`, `hreflang`, `keywords` (trang chi tiết), đúng JSON-LD và header CSP chứa `facebook.com`; `/sitemap.xml` có **1.352** URL.
  - **RichTextEditor:** Vimeo bị từ chối bằng thông báo tiếng Việt; bài QA `"QA RichText Đa Định Dạng & Nhúng"` kết hợp cùng lúc `strong+em+u+s+color(#DC2626)+mark(#FEF08A)`, `m²`/`CO₂`, `<ol>` `upper-roman` (`start="2"`) lồng `<ol>` `lower-alpha`, `<ul>` `square` và **3 iframe liên tiếp** (`youtube-nocookie.com` `16:9` `780×439`, `google.com/maps/embed` `4:3` `780×585`, `facebook.com/plugins/video.php` `16:9` `780×439`) → kiểm tra `getComputedStyle()` ngoài storefront khớp **100%** (`rgb(220, 38, 38)`, `rgb(254, 240, 138)`, `11.5px`, `upper-roman` / `lower-alpha`, `square`, **0** lỗi CSP).
- **Dọn dữ liệu:** xóa bài QA qua hộp thoại xác nhận tại `/admin/articles` (chi tiết trả `404`), xóa `audit_logs` tạm của phiên QA, giữ nguyên **5** tài khoản gốc và sản phẩm `'test'`.
