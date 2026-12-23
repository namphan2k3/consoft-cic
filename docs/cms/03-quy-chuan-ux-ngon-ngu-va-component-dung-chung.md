# CMS 03 – Quy Chuẩn Ngôn Ngữ Dễ Hiểu, Màu Sắc & Kiến Trúc Dùng Chung

> **Cam kết sản phẩm:** CMS mới đáp ứng **đầy đủ nghiệp vụ của `AdminCP` cũ**, nhưng **gọn hơn, dễ dùng hơn**, **không nhét từ kỹ thuật vào màn hình nhân viên**, và có bộ thành phần dùng chung rõ ràng để mở rộng lâu dài (Wave 4B → 4D).

---

## 1. Quy Tắc Ngôn Ngữ (Không Dùng Từ Kỹ Thuật Trên Giao Diện)
Người sử dụng chính là **nhân viên kinh doanh, biên tập viên, quản lý nội dung** — không phải lập trình viên.

| ❌ Cấm hiển thị trên UI CMS | ✅ Thay bằng tiếng Việt tự nhiên |
| :--- | :--- |
| `Zero-Trust CMS · Schema consoft_web` | `Hệ thống quản trị website CIC Consoft` |
| `Xác thực Zero-Trust · HMAC-SHA256` | `Đăng nhập dành cho nhân viên quản trị` |
| `Leads` / `Hộp thư Leads` | `Yêu cầu khách hàng` |
| `RBAC` / `Tài khoản RBAC` | `Tài khoản quản trị` |
| `Audit` / `Nhật ký Audit` | `Lịch sử thao tác` |
| `Redirect 308` / `SEO & Redirect 308` | `SEO & Chuyển hướng link` |
| `Slug` | `Đường dẫn trang` |
| `Meta Title` / `Meta Description` / `Meta Keywords` | `Tiêu đề Google` / `Mô tả ngắn trên Google` / `Từ khóa tìm kiếm` |
| `Draft` / `Published` | `Đang ẩn` / `Đang hiển thị` |
| `Patch` / `Atomic` / `DB` / `consoft_web` / `JSON` / `Wave 4B..4D` | Ẩn hoàn toàn khỏi UI |
| `Super Admin` / `Editor` / `Sales` | `Quản trị viên` / `Biên tập viên` / `Kinh doanh` |

---

## 2. Quy Chuẩn Màu Sắc Dịu Mắt & Sidebar (Đúng Nhận Diện CIC Option A)
- **Nền làm việc chính:** sáng nhẹ (`bg-surface-soft` `#F8FAFC`), khung nội dung trắng sạch (`bg-white`), viền mảnh dịu (`border-line` `#E2E8F0`).
- **Sidebar (`w-[264px]`):** xanh navy đậm (`bg-brand-navy` `#0B1B36`), chữ trắng dịu (`text-white/75`).
  - **Trạng thái active dịu mắt:** dùng vạch cam trái `3px` + nền sáng nhẹ (`border-l-[3px] border-brand-primary bg-white/[0.12] font-semibold text-white`) kèm icon màu cam (`text-brand-primary`). Không dùng mảng cam đặc tràn cả dòng gây chói.
  - **Thanh cuộn tối mảnh (`.cic-sidebar-scroll`):** bắt buộc dùng thanh cuộn mỏng trong suốt `5px` (`scrollbar-width: thin`, thumb `rgba(255,255,255,0.16)`). **Cấm** để thanh cuộn trắng mặc định của Windows xuất hiện trên nền tối.
  - **Nhãn ngắn gọn, không cắt chữ `...`:** tên mục menu phải súc tích để hiển thị trọn vẹn (VD: `Tin tức`, `SEO & Chuyển hướng`).
  - **Gom nhóm mục chưa ra mắt:** các chức năng chưa mở không được rải chữ `"Sắp có"` chi chít bên cạnh từng dòng (gây dài menu và rối mắt). Phải gom vào **1 mục đóng/mở gọn** ở cuối menu (`Chức năng sắp ra mắt (N)`, mặc định **đóng**).
- **Nút hành động chính:** mỗi màn hình chỉ 1 nút cam chính (`Thêm mới`, `Lưu thay đổi`); nút phụ dùng nền trắng viền xám.
- **Trạng thái (màu pastel dễ nhìn, không chói):**
  - *Mới / Chờ xử lý:* nền cam rất nhạt `bg-brand-primary-light` + chữ cam đậm `text-brand-primary`.
  - *Đang xử lý:* xanh dương nhạt `bg-blue-50 text-blue-700`.
  - *Hoàn thành / Đang hiển thị:* xanh lá nhạt `bg-emerald-50 text-emerald-700`.
  - *Đang ẩn / Spam:* xám nhẹ `bg-slate-100 text-slate-600`.
  - *Xóa / Cảnh báo:* đỏ dịu `text-red-600 hover:bg-red-50`.

---

## 3. Quy Chuẩn Trang Riêng (Full-Page Editor) vs Hộp Thoại (Modal)

> **Nguyên tắc chọn kiểu màn hình:** Chỉ dùng **Modal** cho các biểu mẫu ngắn, thao tác nhanh. Mọi biểu mẫu dài, có trình soạn thảo văn bản (`RichTextEditor`), song ngữ VI/EN, hoặc hộp SEO **bắt buộc mở thành trang riêng toàn màn hình** với bố cục 2 cột thoáng (`xl:grid-cols-[minmax(0,1fr)_320px]`).

### Lý do ưu tiên Trang riêng cho form dài
1. **Rộng rãi, dễ biên tập:** `RichTextEditor` (bảng, ảnh, video, chữ đậm/nghiêng) và các mục tài liệu/ảnh phụ cần toàn bộ chiều rộng màn hình để không bị gò bó.
2. **An toàn khi nhập liệu:** tránh người dùng lỡ bấm ra ngoài nền mờ hoặc ấn `Escape` làm đóng hộp thoại và mất nội dung đang soạn dở.
3. **Có đường dẫn riêng (URL):** mở nhiều tab song song để đối chiếu giữa hai sản phẩm, F5 tải lại không mất ngữ cảnh, chia sẻ link trực tiếp cho đồng nghiệp kiểm duyệt được.
4. **Dễ cuộn, không bị cuộn lồng nhau (nested scroll):** bỏ hẳn tình trạng trang ngoài cuộn một kiểu, hộp thoại giữa cuộn một kiểu.

### Tiêu chí phân loại áp dụng cho Wave 4A → 4D
| Kiểu màn hình | Tiêu chí | Áp dụng cho các phân hệ |
| :--- | :--- | :--- |
| **Trang riêng (Full-Page Editor)** | > 6 trường dữ liệu, **hoặc** có `RichTextEditor`, **hoặc** có song ngữ VI/EN + SEO, **hoặc** có danh sách con lồng nhau (tài liệu, ảnh phụ). | • **Danh mục phần mềm:** `/admin/categories/new`, `/admin/categories/[id]` *(4B)*<br>• **Sản phẩm:** `/admin/products/new`, `/admin/products/[id]` *(4B)*<br>• **Các mục tính năng SP:** `/admin/products/[id]/features` *(4B)*<br>• **Tin tức / Bài viết:** `/admin/articles/new`, `/admin/articles/[id]` *(4C)*<br>• **Trang tĩnh:** `/admin/pages/[id]` *(4C)*<br>• **Cài đặt chung:** `/admin/settings` *(4D)* |
| **Hộp thoại gọn (Modal `max-w-lg`/`max-w-xl`)** | ≤ 6 trường đơn giản, **không có** `RichTextEditor` lớn, **không có** hộp SEO, thao tác thêm/sửa nhanh tại chỗ. | • **Yêu cầu khách hàng:** xem/đổi trạng thái nhanh *(4A)*<br>• **Chuyên mục tin tức** *(4C)*<br>• **Banner & Slide** *(4C)*<br>• **Khách hàng & Đối tác** *(4C)*<br>• **Nhân viên hỗ trợ** *(4C)*<br>• **Chuyển hướng link** *(4D)*<br>• **Tài khoản quản trị** *(4D)*<br>• **Xác nhận xóa** (`AdminConfirmDialog`) |

---

## 4. Đủ Chức Năng Như `AdminCP` Cũ (Không Ôm Tính Năng Thừa)
Đối chiếu trực tiếp để nhân viên quen tay dùng ngay:
1. **Tổng quan (`/admin`):** số liệu nhanh & các yêu cầu mới nhất.
2. **Yêu cầu khách hàng (`/admin/leads`):** thay `AdminCP/contacts` — xem, lọc, đổi trạng thái, thêm/sửa/xóa, xuất Excel (CSV).
3. **Danh mục phần mềm (`/admin/categories`):** thay `AdminCP/productcategories` — cây đa cấp, thứ tự, bật/tắt menu, VI/EN, SEO.
4. **Sản phẩm & Các mục tính năng (`/admin/products`):** thay `AdminCP/products` + `factories` — thông tin chung, ảnh, tài liệu, video, cấu hình, **soạn thảo trực quan**, quản lý các mục tính năng & ảnh minh họa phụ, VI/EN, SEO.
5. **Tin tức & Chuyên mục (`/admin/articles`):** thay `AdminCP/articles` + `categories` — bài viết & chuyên mục trong 1 trang, soạn thảo trực quan, ảnh đại diện, VI/EN, SEO.
6. **Trang tĩnh (`/admin/pages`):** thay `AdminCP/staticpages` — soạn thảo nội dung giới thiệu/chính sách, VI/EN, SEO.
7. **Banner & Hình ảnh đầu trang (`/admin/banners`):** thay `AdminCP/ads` + `adsgroups` — slide trang chủ & banner trang trong, thứ tự, link, bật/tắt.
8. **Khách hàng & Đối tác (`/admin/partners`):** thay `AdminCP/partners` — logo chạy ngang cuối trang, link, thứ tự.
9. **Nhân viên hỗ trợ (`/admin/supports`):** thay `AdminCP/supports` — danh sách kinh doanh miền Bắc / miền Nam (SĐT, Zalo, Email).
10. **Thư viện ảnh (`/admin/media`):** thay `ckfinder` — xem, tải lên, tìm, xóa, chọn ảnh chèn thẳng vào bài viết/sản phẩm.
11. **SEO & Chuyển hướng link (`/admin/seo`):** quản lý link cũ `.html` tự chuyển sang trang mới.
12. **Cài đặt chung (`/admin/settings`):** thay `AdminCP/configs` — tên công ty, hotline, email, địa chỉ HN/HCM, link Facebook/YouTube/Zalo.
13. **Tài khoản & Lịch sử thao tác (`/admin/users`, `/admin/logs`):** thay `AdminCP/users` — phân quyền 3 vai trò, khóa/mở tài khoản, xem ai đã sửa gì.

---

## 5. Kiến Trúc Dùng Chung (Xây 1 Lần, Tái Sử Dụng Cho Mọi Phân Hệ 4B → 4D)

### A. Tiện ích logic dùng chung (`src/lib/`)
| File | Nhiệm vụ |
| :--- | :--- |
| `src/lib/admin-labels.ts` | Nguồn sự thật duy nhất cho nhãn tiếng Việt (vai trò, trạng thái, loại yêu cầu, định dạng ngày `dd/MM/yyyy HH:mm`). |
| `src/lib/slug.ts` | Sinh đường dẫn trang không dấu tiếng Việt (dùng chung cả trình duyệt & API). |
| `src/lib/csv.ts` | Xuất file CSV/Excel chuẩn tiếng Việt (BOM UTF-8, chống lỗi công thức). |
| `src/lib/revalidate-storefront.ts` | Làm mới cache các trang ngoài website công khai ngay sau khi CMS Lưu/Xóa. |

### B. Thành phần giao diện dùng chung (`src/components/admin/`)
| Component | Dùng cho | Trạng thái |
| :--- | :--- | :--- |
| `AdminWorkspaceShell` | Khung menu trái (`w-[264px]`, thanh cuộn tối mảnh, active viền cam trái dịu, gom mục sắp ra mắt) & thanh tiêu đề | ✅ Đã nâng cấp |
| `AdminPageHeader` | Tiêu đề + mô tả ngắn + nút `Thêm mới` / hành động phụ cho trang danh sách | ✅ Đã có |
| `AdminEditorHeader` | Thanh đầu trang soạn thảo (link quay lại, tiêu đề, nút xem ngoài website, nút Lưu/Hủy, tab chuyển mục) | ✅ Xây mới cho 4B/4C/4D |
| `AdminStatusBadge` & `AdminStatusToggle` | Nhãn trạng thái & nút gạt `Đang hiển thị / Đang ẩn` 1 chạm | ✅ Xây mới ngay đợt này |
| `AdminDataTable` | Bảng danh sách, tìm kiếm, sắp xếp, phân trang, tự chuyển thẻ `< 960px` | ✅ Đã có |
| `AdminConfirmDialog` | Hộp thoại xác nhận trước khi xóa (không dùng popup mặc định trình duyệt) | ✅ Đã có |
| `AdminToastProvider` | Thông báo góc màn hình sau mỗi thao tác | ✅ Đã có |
| `AdminModal` | Khung popup nhập liệu chuẩn (cuộn nội dung, cố định nút Hủy/Lưu, `Escape`) | ✅ Xây mới ngay đợt này |
| `AdminBilingualTabs` | Thanh chuyển **Tiếng Việt / English** dùng chung cho form song ngữ | ✅ Xây mới ngay đợt này |
| `AdminImageField` | Chọn ảnh, xem trước thumbnail, dán đường dẫn, tải ảnh lên & xóa nhanh | ✅ Xây mới ngay đợt này |
| `AdminOrderInput` | Ô đổi nhanh thứ tự hiển thị (nút lên/xuống hoặc nhập số) | ✅ Xây mới ngay đợt này |
| `AdminSeoBox` | Hộp chỉnh Tiêu đề/Mô tả Google + xem trước kết quả tìm kiếm | ✅ Đã có (đang làm sạch từ ngữ) |
| `RichTextEditor` | Trình soạn thảo văn bản trực quan TipTap (chữ, bảng, ảnh, YouTube, mã HTML) | ✅ Đã có (đang làm sạch từ ngữ) |
| `AdminMediaLibraryModal` | Hộp chọn ảnh trực tiếp từ Thư viện ảnh (tích hợp nút `Chọn thư viện` trong `AdminImageField`) | ✅ Đã hoàn thành (Wave 4D) |
| `AdminUnsavedGuard` | Cảnh báo khi đóng form/rời trang lúc chưa lưu | ⬜ Wave 4B |

> **Phân tích mở rộng tương lai:** Nhờ tách riêng `admin-labels.ts`, `AdminStatusToggle`, `AdminBilingualTabs`, `AdminImageField`, `AdminModal`, `revalidate-storefront.ts`, mỗi phân hệ mới ở **Wave 4B/4C/4D** chỉ cần viết phần cấu hình cột + trường dữ liệu đặc thù (~150–250 dòng/module), giảm ~60% code lặp và đảm bảo **100% đồng nhất trải nghiệm** trên toàn bộ 13 màn hình CMS.
