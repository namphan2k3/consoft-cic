---
description: Chuyển đổi từng thực thể từ Mock JSON sang PostgreSQL (schema consoft_web) không sửa UI
---
# /switch-to-db <entity>

1. Kiểm tra `docs/02-data-model.md` và migration SQL trong `supabase/migrations/`.
2. Chạy migration vào schema `consoft_web` và nạp dữ liệu từ ETL/JSON (giữ nguyên `slug` và quan hệ).
3. Hoàn thiện `src/features/<entity>/db.repo.ts`, map `snake_case → camelCase` qua `to<Entity>(row)` và parse bằng Zod.
4. **Không sửa `service.ts` hay UI.**
5. Bật `DATA_SOURCE_<ENTITY>=db` trong `.env.local`, chạy test đối chiếu đồng dạng `mock` vs `db`.
6. Cập nhật `docs/04-task-board.md`, `docs/07-nhat-ky-lam-viec.md` và `docs/11-nhat-ky-update-production.md`.
