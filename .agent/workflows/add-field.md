---
description: Quy trình 6 bước đồng bộ khi thêm hoặc sửa trường dữ liệu giữa Mock JSON và PostgreSQL
---
# /add-field <entity> <fieldName>

1. Cập nhật `docs/02-data-model.md` (cột SQL `snake_case` và trường TypeScript `camelCase`).
2. Cập nhật Zod Schema `src/features/<entity>/schema.ts` với `.nullable().default(...)`.
3. Cập nhật DB Mapper `src/features/<entity>/db.repo.ts` (`to<Entity>(row)`).
4. Cập nhật SQL Migration trong `supabase/migrations/` (`ADD COLUMN IF NOT EXISTS` trong schema `consoft_web`).
5. Cập nhật `src/mocks/data/<entity>.json` và script ETL/seed.
6. Chạy `/before-commit` và ghi nhận vào `docs/07-nhat-ky-lam-viec.md` (kèm `docs/11-nhat-ky-update-production.md` nếu có migration).
