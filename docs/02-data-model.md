# 02. Kiểm Toán 32 Bảng Di Sản & Từ Điển Dữ Liệu PostgreSQL (`consoft_web`)

## 1. Kiểm Toán Thực Tế 32 Bảng MySQL (`D:\Workspace\consoft\db\consoft_db.sql`)

### A. Nhóm Giữ & Migrate (14 bảng nguồn có dữ liệu đang chạy thực tế)
| Bảng MySQL cũ | Số dòng | Quyết định | Bảng đích `consoft_web` | Phát hiện quan trọng từ audit code PHP |
| :--- | ---: | :--- | :--- | :--- |
| `product_categories` | 67 | **MIGRATE** | `categories` | **Nguồn thực tế của Menu chính 3 cấp** (`pid=0`: `PM Kết cấu`, `Bentley`, `CAD-CAM`, `BIM Tools`, `Solutions`, `SP khác`). Kiểm tra loại bản ghi test (`test`, `ABC`). Cờ `show_product` điều khiển menu cấp 3. |
| `products` | 284 | **MIGRATE** | `products` | Có `vn_dacdiem`/`en_dacdiem` (hiển thị dưới ảnh card 3×2), `home=1` (top 6 trang chủ), `vn_feature`/`en_feature` (thực chất là **Tab Cấu hình `#config`**!), `linkyoutube` (**Tab Video `#watch`**), và `properties` (PHP `serialize`: `banner`, `vn_files[]`/`en_files[]` cho **Tab Tài liệu `#compare`**, `download`). |
| `factories` | 518 | **MIGRATE** | `product_features` | **Tab Tính năng `#feature`**: mỗi bản ghi `pid = product.id` là 1 mục lớn có pill sticky + scrollspy. Cột `properties` (PHP `serialize`) chứa mảng **sub-tab ảnh + chú thích** (`titleFT`, `images`, `imgDetail`)! |
| `categories_factory` | 80 | **MIGRATE (Tham chiếu)** | Gộp `sort_order` / `product_feature_links` | Liên kết sắp xếp phụ giữa danh mục & tính năng |
| `articles` | 398 | **MIGRATE** | `articles` | Tin tức (`cid=1`) và bài viết Giới thiệu (`cid=42..46`), song ngữ `vn_*`/`en_*`, HTML sanitize |
| `categories` | 6 | **MIGRATE** | `article_categories` | `id=1` là Tin tức; `id<>1` (`42..46`) tạo **5 link cột `Giới thiệu` ở Footer** |
| `static_pages` | 3 | **MIGRATE** | `pages` + `site_settings` | `slug='footer'` (`vn_hn`, `en_hn`, `vn_hcm`, `en_hcm` — **gỡ `<script>` PureChat!**), `slug='hotline'`, `slug='contact'` |
| `ads_groups` | 4 | **MIGRATE** | `banners.group_key` | `2` = Slide trang chủ (8 slide), `7` = Logo (thay bằng **CIC Since 1990**), `8` = Banner trang trong, `9` = Logo mobile |
| `ads` | 20 | **MIGRATE** | `banners` | Giữ `vn_name`/`en_name`, `vn_detail`/`en_detail`, `link`, `avatar` (từ `uploads/heroban/`) |
| `partners` | 45 | **MIGRATE** | `partners` | Dải **"KHÁCH HÀNG CỦA CHÚNG TÔI"** (marquee `uploads/partners/a_*`) trên Footer |
| `supports` | 7 | **MIGRATE** | `supports` | Drawer `HOTLINE <<` bên phải: `nick_yahoo=1` (Miền Bắc), `nick_yahoo=2` (Miền Nam). Bỏ Skype/Yahoo, giữ SĐT/Zalo/Email |
| `configs` | 3 | **MIGRATE** | `site_settings` | Giải mã PHP `serialize()` cho `key='general'` (company, SEO, facebook, youtube, hotline). **BỎ `email_acount`** (SMTP cũ lộ mật khẩu) |
| `contacts` | 2.720 | **MIGRATE (Lọc)** | `leads` | Tiếp nhận từ 3 form thật: **Liên hệ**, **Đăng ký Dùng thử (`#try`)**, **Yêu cầu Báo giá (`#pricing`)**. Lọc spam & xử lý CESU-8 dòng 1315 |
| `product_vote` | 17 | **BỎ/LƯU TRỮ** | — | Lưu ý: `vote.php` cũ thậm chí còn ghi vào file tĩnh `cache/vote.json`, không dùng DB! |

### B. Nhóm Ngưng Dùng / Code Chết (18 bảng cũ)
- `menu` (10): **Không được dùng trên giao diện thực tế** (header đọc `product_categories`).
- `orders` (0), `order_item` (21 mồ côi), `product_images` (0), `weblinks` (0): Dữ liệu rỗng/mồ côi từ template Lioa cũ.
- `counters` (1), `login` (416), `user_online` (167): Thay bằng GA4 & cookie HMAC.
- `exhibitors` (4), `galleries` (2), `gallery_groups` (2 — khiến `hinh-anh.html` trả trang trắng), `artists` (9), `promotion` (2), `comments` (4): Phân hệ cũ không còn hiển thị.
- `language` (2 — gồm Tiếng Trung cũ), `users` (4), `users_type` (4): Thay bằng i18n VI/EN & Zero-Trust Auth mới (cấm migrate mật khẩu cũ).

## 2. Schema PostgreSQL Đích Cô Lập: `consoft_web` (14 bảng nghiệp vụ sạch)
1. `consoft_web.categories` (`id`, `legacy_id`, `parent_id`, `slug`, `name`, `description_html`, `banner_url`, `show_products_in_menu`, `show_home`, `sort_order`, `status`, `seo_*`, `en_status`, `en_data`, `created_at`, `updated_at`)
2. `consoft_web.products` (`id`, `legacy_id`, `category_id`, `code`, `slug`, `name`, `short_feature`, `description_html`, `system_config_html`, `video_embed_html`, `banner_url`, `image_url`, `documents_json`, `download_file`, `is_featured_home`, `sort_order`, `status`, `seo_*`, `en_status`, `en_data`, `created_at`, `updated_at`)
3. `consoft_web.product_features` (`id`, `legacy_id`, `product_id`, `title`, `content_html`, `icon_url`, `sub_tabs_json`, `sort_order`, `status`, `en_status`, `en_data`, `created_at`, `updated_at`) — ánh xạ từ `factories` (518 dòng)
4. `consoft_web.article_categories` (`id`, `legacy_id`, `parent_id`, `slug`, `name`, `sort_order`, `status`, `seo_*`, `en_status`, `en_data`)
5. `consoft_web.articles` (`id`, `legacy_id`, `category_id`, `slug`, `title`, `sapo`, `content_html`, `image_url`, `sort_order`, `status`, `published_at`, `seo_*`, `en_status`, `en_data`, `created_at`, `updated_at`)
6. `consoft_web.pages` (`id`, `legacy_id`, `slug`, `title`, `content_html`, `extra_json`, `status`, `seo_*`, `en_status`, `en_data`, `updated_at`)
7. `consoft_web.banners` (`id`, `legacy_id`, `group_key`, `title`, `description`, `image_url`, `link_url`, `sort_order`, `status`, `en_data`)
8. `consoft_web.partners` (`id`, `legacy_id`, `name`, `logo_url`, `website_url`, `sort_order`, `status`)
9. `consoft_web.supports` (`id`, `legacy_id`, `full_name`, `region` (`north|south`), `phone`, `email`, `zalo`, `sort_order`, `status`)
10. `consoft_web.leads` (`id`, `legacy_id`, `lead_type` (`contact|trial|pricing`), `product_name`, `full_name`, `company`, `email`, `phone`, `address`, `message`, `source_page`, `status` (`new|processing|done|spam`), `created_at`)
11. `consoft_web.site_settings` (`key`, `value_json`, `updated_at`) — chứa cả thông tin **Trụ sở Hà Nội** & **Chi nhánh TP.HCM**
12. `consoft_web.redirects` (`id`, `source_path`, `destination_path`, `status_code`, `is_active`, `created_at`)
13. `consoft_web.media_assets`
14. `consoft_web.admin_users` & `consoft_web.audit_logs` (Phase 3/4)

## 3. Quy Ước Đặt Tên & Song Ngữ
- SQL: `snake_case` trong schema cô lập `consoft_web` (xem `supabase/migrations/0001..0006*.sql`).
- TypeScript / Zod: `camelCase` (`to<Entity>(row)` trong `db.repo.ts`).
- `1 row = 1 entity`: Bản dịch tiếng Anh nằm trong `en_data` JSONB, cấm tạo bảng `*_en`.
- **Ghi chú thực tế từ ETL & Dry-run Phase 3:**
  - Khóa chính `id` dùng `TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text` để bảo toàn nguyên vẹn ID di sản và chạy được trên PostgreSQL 13+ không cần extension ngoài `consoft_web`.
  - `consoft_web.products.category_id` cho phép `NULL` để bảo toàn bản ghi `draft` `lumion` (`legacy cid=0`).
  - `scripts/db-seed-legacy.mjs` tự lọc và báo cáo **42 bản ghi mồ côi** trong `product_features` (không có `product_id` trong `products`), nạp đúng **476** bản ghi hợp lệ.
  - Tổng cộng **16 bảng** (15 bảng nghiệp vụ + `schema_migrations`), 100% bật `ENABLE ROW LEVEL SECURITY`.
