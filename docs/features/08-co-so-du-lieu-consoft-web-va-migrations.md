# Module Doc – Cơ Sở Dữ Liệu PostgreSQL Cô Lập (`consoft_web`) & SQL Migrations

## 1. Phạm Vi & Nguyên Tắc Cô Lập (`ADR-003`)
- Toàn bộ **16 bảng** (15 bảng nghiệp vụ + `schema_migrations`) nằm **100% trong schema `consoft_web`**.
- Tuyệt đối không tạo, sửa hay xóa bất kỳ đối tượng nào ngoài `consoft_web`.
- Toàn bộ khóa chính `id` dùng kiểu `TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text` để bảo toàn nguyên vẹn ID từ ETL JSON di sản và tương thích PostgreSQL 13+.

## 2. Danh Sách SQL Migrations (`supabase/migrations/`)
- `0001_init_schema_and_enums.sql`: tạo schema `consoft_web`, bảng `schema_migrations`, hàm trigger `set_updated_at()`.
- `0002_catalog_tables.sql`: `categories`, `products` (`category_id` cho phép `NULL` để bảo toàn bản ghi draft `lumion` có `cid=0`), `product_features` (FK `ON DELETE CASCADE` tới `products`).
- `0003_editorial_and_pages.sql`: `article_categories`, `articles`, `pages`.
- `0004_marketing_leads_and_settings.sql`: `banners`, `partners`, `supports`, `leads`, `site_settings` (`key TEXT PRIMARY KEY`), `redirects` (`source_path UNIQUE`).
- `0005_media_admin_and_audit.sql`: `media_assets`, `admin_users` (`super_admin | editor | sales`, không migrate mật khẩu PHP cũ), `audit_logs`.
- `0006_rls_and_grants.sql`: bật `ENABLE ROW LEVEL SECURITY` trên toàn bộ 16 bảng; chỉ cấp `SELECT` công khai cho `status = 'published'` / `is_active = true` / `key = 'general'` nếu tồn tại role `anon`/`authenticated`; khóa toàn bộ bảng nhạy cảm (`leads`, `admin_users`, `audit_logs`, `schema_migrations`) cho `service_role`.

## 3. CLI Vận Hành
- `npm run db:migrate -- --dry-run` / `npm run db:migrate` (`scripts/db-migrate.mjs`)
- `npm run db:seed:legacy -- --dry-run` / `npm run db:seed:legacy` (`scripts/db-seed-legacy.mjs` — tự động sắp xếp cha trước con, map `lumion.category_id` → `NULL`, lọc sạch **42 bản ghi mồ côi** trong `product_features`)
- `npm run db:verify:parity` (`scripts/db-verify-parity.mjs`)
