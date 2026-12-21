# 11. Nhật Ký Update Production (`consoft_web`)

> **Bắt buộc ghi bổ sung** mỗi khi thay đổi Database (`supabase/migrations/**`), Auth/RBAC, Biến môi trường (`.env.example`), Storage (`consoft-media`), ETL Production hoặc script Deploy (`scripts/**`).
> Toàn bộ SQL Production bắt buộc cô lập trong schema **`consoft_web`**.

---

## [2026-12-21] – Wave 2B: Dynamic 301 Redirects (`next.config.mjs`), `robots.ts` & `sitemap.ts`
- **Phạm vi:** Gộp 677+ quy tắc 301 Redirect từ `src/mocks/data/redirects.json` vào `next.config.mjs` (đã khử trùng lặp và lọc ký tự hợp lệ), thêm `images: { unoptimized: true }`, `src/app/robots.ts`, `src/app/sitemap.ts`.
- **Tác động Production DB:** Chưa tác động Production DB (`DATA_SOURCE=mock`).

## [2026-12-21] – Wave 2A: Thêm ETL Pipeline, Route `/uploads/[...path]` & `POST /api/leads`
- **Phạm vi:** Thêm `scripts/etl-legacy-to-mock.py` (chỉ đọc `D:\Workspace\consoft\db\consoft_db.sql`), Route Handler `src/app/uploads/[...path]/route.ts` (chặn traversal & file thực thi, `ADR-008`), và `POST /api/leads` (Zod validation + honeypot anti-spam).
- **Tác động Production DB:** Chưa tác động Production DB (`DATA_SOURCE=mock`). Lưu ý khi lên Phase 3: đổi `/uploads/[...path]` sang Storage `consoft-media` và nối `dbLeadRepo` + rate-limit/Turnstile + SMTP mới.

## [2026-12-21] – Khởi tạo cấu hình môi trường & Quy hoạch schema cô lập `consoft_web`
- **Phạm vi:** Thiết lập `.env.example` (khai báo `SUPABASE_DB_SCHEMA=consoft_web`, `SUPABASE_STORAGE_BUCKET=consoft-media`, `LEGACY_DATA_ROOT=D:/Workspace/consoft`), Production Env Guard (`src/lib/env.ts`) và quy ước migration tại `supabase/migrations/0000_readme.md`.
- **Tác động Production DB:** Chưa có migration SQL nào được chạy; Production `consoft.vn` hiện tại hoàn toàn không bị tác động.
- **Lưu ý bảo mật cho Ops:** Sau khi cutover nên đổi mật khẩu Plesk, đổi mật khẩu MySQL `consoft_dbuser` và đóng truy cập công khai cổng `3306` trên server Windows cũ.
