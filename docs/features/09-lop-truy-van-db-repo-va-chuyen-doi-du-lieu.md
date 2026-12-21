# Module Doc – Lớp Truy Vấn `db.repo.ts`, Dual DB Adapter & Chuyển Đổi Dữ Liệu

## 1. Dual DB Adapter (`src/lib/db-client.ts` – `ADR-009`)
- Định nghĩa interface `DbAdapter` thống nhất (`selectAll`, `selectOne`, `insertOne`, `upsertOne`) cùng kiểm tra regex `/^[a-z_][a-z0-9_]*$/` cho mọi tên schema, bảng và cột (chặn SQL identifier injection).
- Tự động chọn driver theo biến môi trường:
  1. `DATABASE_URL` → dùng `pg` `Pool` trực tiếp trên PostgreSQL (phù hợp PostgreSQL 18 local hoặc managed Postgres).
  2. `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` → dùng `@supabase/supabase-js` `.schema(SUPABASE_DB_SCHEMA)`.
- Hỗ trợ tiêm fake adapter qua `setDbAdapterForTest()` phục vụ unit & parity testing mà không cần kết nối DB sống.

## 2. Hoàn Thiện 10/10 Repository DB (`Zero-UI-Rewrite`)
Mọi thực thể đã có đủ 5 file kiến trúc 3 lớp (`schema.ts`, `repository.ts`, `mock.repo.ts`, `db.repo.ts`, `service.ts`) và chọn nguồn riêng từng thực thể tại `src/lib/repo-factory.ts`:
1. `categories` (`DATA_SOURCE_CATEGORIES`)
2. `products` + `product_features` (`DATA_SOURCE_PRODUCTS`)
3. `articles` + `article_categories` (`DATA_SOURCE_ARTICLES`)
4. `pages` (`DATA_SOURCE_PAGES`)
5. `banners` (`DATA_SOURCE_BANNERS`)
6. `partners` (`DATA_SOURCE_PARTNERS`)
7. `supports` (`DATA_SOURCE_SUPPORTS`)
8. `settings` (`DATA_SOURCE_SETTINGS`)
9. `leads` (`DATA_SOURCE_LEADS`)
10. `redirects` (`DATA_SOURCE_REDIRECTS`) — tách mới từ `src/app/[...legacy]/page.tsx` để loại bỏ import `loadMockJson` ở lớp UI.

## 3. Kiểm Thử Đồng Dạng (`tests/unit/phase3-db-layer.test.ts`)
- Kiểm toán tĩnh 6 file SQL migration (`0001..0006`).
- Round-trip mapping `snake_case → camelCase` cho toàn bộ 10 thực thể từ dữ liệu thật `src/mocks/data/*.json`.
- Test thực thi toàn bộ 10 `db*Repo` qua in-memory `DbAdapter`.
