# 06. Phân Tích Toàn Diện Chức Năng Hệ Thống `consoft.vn` (Audit Code + Live MCP)

> Tài liệu phân tích thực tế từ toàn bộ controller/view PHP trong `D:\Workspace\consoft\httpdocs\system\application\` **và** kiểm tra trực tiếp trên `https://consoft.vn` bằng Chrome DevTools MCP — **không bê nguyên code cũ**, chỉ giữ đúng nghiệp vụ đang chạy, sửa lỗi và loại bỏ code chết.

---

## 1. Nhóm Chức Năng Đang Chạy & Cốt Lõi (GIỮ + HIỆN ĐẠI HÓA)

| STT | Phân hệ | Nghiệp vụ thực tế trên `consoft.vn` | Cách triển khai trên `consoft-web` |
| :---: | :--- | :--- | :--- |
| 1 | **Header 2 tầng & Sticky Menu 3 cấp** | Top bar trắng: Logo + Tên công ty + 2 Hotline (`+84 859999698`, `+84 886916666`) + Zalo + Search + FB/YT. Menu dính màu xanh: Home, Tin tức, **6 danh mục gốc từ `product_categories`** (`PM Kết cấu`, `Bentley`, `CAD-CAM`, `BIM Tools`, `Solutions`, `SP khác`) xổ 3 cấp (`show_product`), Liên hệ, cờ **VI/EN**. | Giữ nguyên cấu trúc 2 tầng + sticky; đổi logo **CIC Since 1990**, màu `brand-navy` `#0B1B36` + active `brand-primary` `#EA580C`; **sửa lỗi menu cấp 2–3 đè chữ**, thêm responsive drawer + `Escape`. |
| 2 | **Hero Slider trang chủ** | 8 slide từ `ads` (`gid=2`, `uploads/heroban/`): ảnh nền full-width + mô tả + nút `Xem chi tiết` + dots + prev/next. | Giữ đúng trải nghiệm slider full-width, nút cam CIC `#EA580C`, hỗ trợ vuốt/bàn phím/ARIA & `next/image`. |
| 3 | **Sản phẩm nổi bật (3×2)** | Tiêu đề `SẢN PHẨM NỔI BẬT` / *"Công nghệ cho một thế giới tốt đẹp hơn"*. Lấy 6 SP `home=1` (`position ASC`), ảnh + `name - dacdiem`. | Giữ lưới **3 cột × 2 hàng** trên desktop; **sửa lỗi hàng 2 bị ẩn trắng do WOW.js `zoomIn`** — hiện ngay mượt mà. |
| 4 | **Trang Danh mục Sản phẩm** | Banner ngang (`category.avatar` fallback `midde_banner`), tiêu đề danh mục, lưới 3 cột SP thuộc cả danh mục con (`subCateId`). | Giữ anatomy Banner → Tiêu đề → Lưới 3 cột; bổ sung thanh tìm kiếm/lọc nhanh bỏ dấu không phá bố cục. |
| 5 | **Trang Chi tiết Sản phẩm 7 Tab** | Đặc sản của `consoft.vn` (`products/detail.php`): Banner + **7 Tab sticky**: `Tổng quan` (`#details`), `Tính năng` (`#feature`: danh sách `factories` có pill sticky + scrollspy + **sub-tab ảnh/chú thích**), `Tài liệu` (`#compare`: PDF/ảnh từ `properties.*_files`), `Video` (`#watch`: `linkyoutube`), `Cấu hình` (`#config`: `*_feature`), `Dùng thử` (`#try`: form gửi leads), `Báo giá` (`#pricing`: form gửi leads). | Giữ nguyên đủ **7 tab** + scrollspy + sub-tab ảnh; thay jQuery `easytabs`/scroll lag bằng React accessible tabs mượt, PDF viewer sạch, sanitizer HTML/iframe và gộp xử lý 2 form vào `POST /api/leads` (`lead_type='trial' \| 'pricing'`). |
| 6 | **Tin tức & Giới thiệu** | `/tin-tuc.html`: Banner ngang + lưới 3 cột bài viết (ảnh + tiêu đề + sapo 200 ký tự) + phân trang. 5 mục Giới thiệu ở Footer (`categories` `id<>1`). | Giữ bố cục Banner → Lưới 3 cột → Trang đọc bài `max-w-[780px]`, HTML sanitize an toàn. |
| 7 | **Dải Khách hàng (Logo Marquee)** | `KHÁCH HÀNG CỦA CHÚNG TÔI` — 45 logo `partners` chạy ngang liên tục (`simplyScroll`) ngay trên Footer. | Giữ marquee chạy mượt bằng CSS animation chuẩn (tự dừng khi hover, tôn trọng `prefers-reduced-motion`). |
| 8 | **Footer 4 cột (HN + TP.HCM)** | `Giới thiệu` \| `Danh mục` (6 danh mục gốc) \| `Liên hệ — Hà Nội` (VG Building, 235 Nguyễn Trãi) \| `Chi nhánh TP.HCM` (36 Nguyễn Huy Lượng). | Giữ nguyên 4 cột trên nền `brand-footer` (`#060F20`); sửa lỗi link `Danh mục` đang rỗng (`href=""`) trên web cũ và bỏ `hinh-anh.html` rỗng. |
| 9 | **Drawer `HOTLINE <<` nổi bên phải** | Tab cam dính mép phải mở hộp hỗ trợ kinh doanh 2 miền Bắc (`nick_yahoo=1`) / Nam (`nick_yahoo=2`). | Giữ nguyên vị trí/cảm giác quen thuộc màu cam CIC `#EA580C`, thay icon Skype cũ bằng **Điện thoại / Zalo / Email**. |
| 10 | **Trang Liên hệ & Form tư vấn** | Form 5–6 trường + 2 cột địa chỉ HN & TP.HCM kèm 2 bản đồ Google Maps. | Giữ đúng 2 cột HN + TP.HCM + 2 bản đồ; **sửa lỗi bản đồ Hà Nội đang ghim sai địa chỉ cũ** (`37 Lê Đại Hành` → `VG Building, 235 Nguyễn Trãi`). |
| 11 | **Tìm kiếm** | Tìm kiếm từ thanh search ở header → `/tim-kiem.html`. | Nâng cấp tìm cả **VN + EN** bỏ dấu tiếng Việt, tìm cả tên/mô tả SP và bài viết, chặn SQL injection cũ. |
| 12 | **Song ngữ VN / EN** | Chuyển ngôn ngữ bằng cờ VN/EN (`$_SESSION['lang']`). | Routing chuẩn `/...` (VI) và `/en/...` (EN), SEO `hreflang` đầy đủ, giữ nguyên vị trí khi đổi ngôn ngữ. |

---

## 2. Danh Sách Lỗi Nghiêm Trọng Trên Web Cũ Đã Phát Hiện (BẮT BUỘC SỬA)
1. **Lỗi giao diện hàng 2 Sản phẩm nổi bật:** WOW.js giữ `visibility: hidden` làm 3 SP hàng 2 (`PLAXIS 3D`, `OpenRail Designer`, `OpenBridge Designer`) bị trống trên màn đầu.
2. **Lỗi menu đa cấp 3 tầng:** Trong suốt/chồng lấp chữ khi mở dropdown (`Bentley` đè lên `CAD-CAM` và trượt đè Hero Slider).
3. **Lỗi ghi trùng dữ liệu form Dùng thử (`products.php` dòng 257–259):** Gọi `$this->contacts_m->addData($datas)` **2 lần liên tiếp** khiến 1 lượt đăng ký lưu thành 2 dòng!
4. **Lỗi chính tả code HTML form Báo giá:** `<button type="sublit">` (sai thành `sublit`).
5. **Lỗi bản đồ Hà Nội sai địa chỉ (`contact.php` dòng 147):** Văn bản ghi `VG Building, 235 Nguyễn Trãi`, nhưng iframe map vẫn ghim `37 Phố Lê Đại Hành`.
6. **Lỗi link rỗng / chết:** Cột `Danh mục` ở Footer để `href=""`; link `hinh-anh.html` trả trang trắng 0 ảnh; menu/route ghi nhầm `cis.html` thay vì `csi.html`.
7. **Lỗi XSS / mã độc bên thứ 3:** Thẻ `<script>` PureChat nhúng cứng trong DB (`static_pages.id=45`); `<script>` copy-block lỗi dấu ngoặc cong (`<script type=”text/javascript>`) trong `view/index.php`.
8. **Lỗi bảo mật nghiêm trọng:** Thông tin DB lộ trong `define.php`; SMTP mật khẩu lộ trong `configs.email_acount`; SQL string concatenation trong `Search()`; `mail_from` gán cứng `info@thuanthanhco.com` (code copy từ dự án khác!); `AdminCP` cũ dùng xác thực lỗi thời.
9. **Lỗi SEO:** Tiêu đề trang SAP2000 dính dấu backtick `` `SAP2000 (v27)... ``; URL có dấu `--` (`civil--bridge-design`); `og:url` nối cứng `?b=1`; thiếu `hreflang`.
10. **Lỗi `products.php` dòng 253:** Gửi mail dùng thử gán cứng `tuandinh@cic.com.vn` trong code.

---

## 3. Code Chết / Di Sản Cũ Từ Template Lioa (LOẠI BỎ HOÀN TOÀN)
- `products_by_categories.php`: Template cửa hàng **Ổn áp Lioa / UPS** còn sót lại trong source.
- `shopping.php` + `cart/*` (`orders` = 0 đơn, `order_item` mồ côi): Chức năng giỏ hàng không dùng.
- `users.php` + `views/users/*`: Đăng ký/đăng nhập thành viên frontend không dùng.
- `exhibitors.php`, `galleries.php` (album rỗng), `comments.php`, `project.php` (`dao-tao.html` đã ẩn khỏi header), `vote.php` (ghi file JSON tĩnh `cache/vote.json`).
- `home.php` cũ (`1.932` dòng, đã bị thay bằng `indexcontroller.php`).
- `menu` table (header thực tế không dùng), `counters`/`user_online`/`login`, `language` (Tiếng Trung cũ), `phpmailer`, `timthumb.php`, `ckfinder`, Facebook/Twitter/Google+ share script đời 2016.
- Các chi tiết từng phân hệ xem tại `docs/features/01..07*.md`.
