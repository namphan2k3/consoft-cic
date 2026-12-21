---
description: Thêm một thực thể dữ liệu mới đủ 5 file (schema + repository + mock.repo + db.repo + service)
---
# /new-entity <entity>

1. Đối chiếu `docs/02-data-model.md`; bổ sung schema bảng trước nếu chưa có.
2. Tạo `src/features/<entity>/` gồm đủ 5 file: `schema.ts`, `repository.ts`, `mock.repo.ts`, `db.repo.ts`, `service.ts`.
3. Tạo `src/mocks/data/<entity>.json` (hoặc trích xuất từ ETL di sản), validate bằng Zod schema.
4. Đăng ký vào `src/lib/repo-factory.ts` và thêm biến `DATA_SOURCE_<ENTITY>` vào `src/lib/env.ts` nếu mới.
5. Viết unit test trong `tests/unit/`.
6. Chạy `/before-commit`.
