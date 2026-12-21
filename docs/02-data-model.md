# 02. Kiểm Toán 32 Bảng Di Sản & Từ Điển Dữ Liệu PostgreSQL (`consoft_web`)

## 1. Kiểm Toán 32 Bảng MySQL Cũ (`D:\Workspace\consoft\db\consoft_db.sql`)

### A. Nhóm Giữ & Migrate (15 bảng nguồn → 10 bảng nghiệp vụ sạch)
| Bảng MySQL cũ | Số dòng | Quyết định | Bảng đích `consoft_web` | Lưu ý ETL |
| :--- | ---: | :--- | :--- | :--- |
| `product_categories` | 67 | **MIGRATE** | `categories` | Cây đa cấp `pid → parent_id`; kiểm tra và loại/ẩn bản ghi test (`test`, `ABC`) |
| `products` | 284 | **MIGRATE** | `products` | Giữ `vn_*` & `en_*` vào cột gốc + `en_data` JSONB; sanitize HTML |
| `factories` | 518 | **MIGRATE** | `product_tabs` | Chứa nội dung các tab tính năng/mô-đun sản phẩm (đã xác nhận UTF-8 chuẩn) |
| `categories_factory` | 80 | **MIGRATE** | `product_tab_links` | Liên kết N-N / thứ tự tab theo danh mục & sản phẩm |
| `product_vote` | 17 | **MIGRATE** | `product_votes` | Đánh giá sản phẩm ẩn danh (giữ lịch sử thống kê) |
| `articles` | 398 | **MIGRATE** | `articles` | Tin tức & Đào tạo, giữ song ngữ `vn_*` / `en_*`, sanitize HTML |
| `categories` | 6 | **MIGRATE** | `article_categories` | Nhóm bài viết (Tin tức, Giới thiệu...) |
| `static_pages` | 3 | **MIGRATE** | `pages` | **Bắt buộc gỡ bỏ `<script>` PureChat** nhúng sẵn ở bản ghi `id=45` |
| `menu` | 10 | **MIGRATE** | `menu_items` | Điều hướng chính (sửa typo cũ `cis.html` → `/san-pham/csi`) |
| `ads_groups` | 4 | **MIGRATE** | `banners` (enum `group_key`) | `Slide Hình`, `Logo`, `Banner trang trong`, `Logo mobile` |
| `ads` | 20 | **MIGRATE** | `banners` | Giữ `vn_name`/`en_name`, `link`, `url_video`, `avatar` |
| `partners` | 45 | **MIGRATE** | `partners` | Danh sách đối tác & hãng phần mềm |
| `supports` | 7 | **MIGRATE** | `supports` | Chuyên viên tư vấn Bắc (`nick_yahoo=1`) / Nam (`nick_yahoo=2`); bỏ Skype/Yahoo, giữ SĐT/Email |
| `configs` | 3 | **MIGRATE** | `site_settings` | Giải mã PHP `serialize()` cho `key='general'`; **BỎ `key='email_acount'` (SMTP cũ)** |
| `contacts` | 2.720 | **MIGRATE (Lọc)** | `leads` | Lọc spam & chuẩn hóa CESU-8 (`\xed\xa0\xbd\xed\xb3\xba` ở 1 dòng spam) trước khi nạp |

### B. Nhóm Ngưng Dùng / Loại Bỏ (17 bảng cũ — Ghi nhận ADR-004)
| Bảng MySQL cũ | Số dòng | Lý do loại bỏ |
| :--- | ---: | :--- |
| `orders`, `product_images`, `weblinks` | 0 | Bảng rỗng không có dữ liệu |
| `order_item` | 21 | Dữ liệu mồ côi (`orders` = 0) |
| `counters`, `login`, `user_online` | 1 / 416 / 167 | Thống kê/phiên cũ trên MySQL, thay bằng GA4 & cookie HMAC |
| `exhibitors`, `galleries`, `gallery_groups`, `artists`, `promotion`, `comments` | 4 / 2 / 2 / 9 / 2 / 4 | Phân hệ cũ không còn sử dụng trên `consoft.vn` |
| `language` | 2 | Hardcode tiếng Việt + Trung Quốc cũ; thay bằng routing VI/EN chuẩn |
| `users`, `users_type` | 4 / 4 | Thay hoàn toàn bằng Zero-Trust Auth mới (cấm migrate mật khẩu cũ) |

## 2. Schema PostgreSQL Đích Cô Lập: `consoft_web` (15 bảng)
1. `consoft_web.categories` (`id`, `legacy_id`, `parent_id`, `slug`, `name`, `summary`, `description_html`, `image_url`, `sort_order`, `show_home`, `status`, `seo_title`, `seo_description`, `seo_keywords`, `en_status`, `en_data`, `created_at`, `updated_at`)
2. `consoft_web.products` (`id`, `legacy_id`, `category_id`, `code`, `slug`, `name`, `summary`, `description_html`, `video_url`, `price_text`, `image_url`, `is_featured`, `sort_order`, `status`, `seo_*`, `en_status`, `en_data`, `created_at`, `updated_at`)
3. `consoft_web.product_tabs` (`id`, `legacy_id`, `product_id`, `slug`, `title`, `content_html`, `image_url`, `sort_order`, `status`, `en_status`, `en_data`, `created_at`, `updated_at`)
4. `consoft_web.product_votes` (`id`, `product_id`, `client_fingerprint`, `rating`, `created_at`)
5. `consoft_web.article_categories` (`id`, `legacy_id`, `parent_id`, `slug`, `name`, `sort_order`, `status`, `seo_*`, `en_status`, `en_data`, `created_at`, `updated_at`)
6. `consoft_web.articles` (`id`, `legacy_id`, `category_id`, `slug`, `title`, `sapo`, `content_html`, `image_url`, `is_featured`, `sort_order`, `status`, `published_at`, `seo_*`, `en_status`, `en_data`, `created_at`, `updated_at`)
7. `consoft_web.pages` (`id`, `legacy_id`, `slug`, `title`, `sapo`, `content_html`, `extra_json`, `status`, `seo_*`, `en_status`, `en_data`, `created_at`, `updated_at`)
8. `consoft_web.menu_items` (`id`, `legacy_id`, `parent_id`, `label`, `href`, `sort_order`, `status`, `en_data`)
9. `consoft_web.banners` (`id`, `legacy_id`, `group_key`, `title`, `image_url`, `video_url`, `link_url`, `sort_order`, `status`, `en_data`, `created_at`, `updated_at`)
10. `consoft_web.partners` (`id`, `legacy_id`, `name`, `logo_url`, `website_url`, `description`, `sort_order`, `status`, `en_data`)
11. `consoft_web.supports` (`id`, `legacy_id`, `full_name`, `region` (`north|south`), `phone`, `email`, `zalo`, `sort_order`, `status`)
12. `consoft_web.leads` (`id`, `legacy_id`, `full_name`, `email`, `phone`, `company`, `subject`, `message`, `source_page`, `status` (`new|processing|done|spam`), `created_at`, `updated_at`)
13. `consoft_web.site_settings` (`key`, `value_json`, `updated_at`)
14. `consoft_web.redirects` (`id`, `source_path`, `destination_path`, `status_code`, `is_active`, `created_at`)
15. `consoft_web.media_assets` & `admin_users` / `audit_logs` (bổ sung chi tiết khi bước sang Phase 3 & Phase 4).

## 3. Quy Ước Đặt Tên & Song Ngữ
- SQL: `snake_case` (nằm trong schema `consoft_web`).
- TypeScript / Zod: `camelCase` (ánh xạ qua `to<Entity>(row)` trong `db.repo.ts`).
- `1 row = 1 entity`: Bản dịch tiếng Anh nằm trong `en_data` JSONB của cùng bản ghi, tuyệt đối không tạo bảng `*_en`.
