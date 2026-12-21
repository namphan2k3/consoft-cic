# Supabase / PostgreSQL Migrations (`consoft_web`)

Toàn bộ SQL migration của dự án **bắt buộc cô lập 100% trong schema `consoft_web`**.
Tuyệt đối không sửa/xóa bảng thuộc các schema khác.

## Danh sách Migrations (`0001..0006`)
| File | Nội dung |
| :--- | :--- |
| `0001_init_schema_and_enums.sql` | Tạo schema `consoft_web`, bảng `schema_migrations`, trigger helper `set_updated_at()` |
| `0002_catalog_tables.sql` | `categories`, `products`, `product_features` + indexes + triggers |
| `0003_editorial_and_pages.sql` | `article_categories`, `articles`, `pages` + indexes + triggers |
| `0004_marketing_leads_and_settings.sql` | `banners`, `partners`, `supports`, `leads`, `site_settings`, `redirects` + indexes + triggers |
| `0005_media_admin_and_audit.sql` | `media_assets`, `admin_users`, `audit_logs` (sẵn sàng cho media sync & CMS Phase 4) |
| `0006_rls_and_grants.sql` | Bật RLS trên toàn bộ 16 bảng, policy đọc `published` cho Storefront, khóa bảng nhạy cảm cho `service_role` |

## Cách chạy
```bash
# Kiểm tra trước (không cần DB)
npm run db:migrate -- --dry-run
npm run db:seed:legacy -- --dry-run
npm run media:audit

# Chạy thật sau khi điền DATABASE_URL trong .env.local
npm run db:migrate
npm run db:seed:legacy
npm run db:verify:parity
```

Mọi thay đổi file trong thư mục này bắt buộc ghi nhận vào `docs/11-nhat-ky-update-production.md`.
