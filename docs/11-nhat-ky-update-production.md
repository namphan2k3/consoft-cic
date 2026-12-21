# 11. Nhật Ký Update Production (`consoft_web`)

> **Bắt buộc ghi bổ sung** mỗi khi thay đổi Database (`supabase/migrations/**`), Auth/RBAC, Biến môi trường (`.env.example`), Storage (`consoft-media`), ETL Production hoặc script Deploy (`scripts/**`).
> Toàn bộ SQL Production bắt buộc cô lập trong schema **`consoft_web`**.

---

## [2026-12-21] – Khởi tạo cấu hình môi trường & Quy hoạch schema cô lập `consoft_web`
- **Phạm vi:** Thiết lập `.env.example` (khai báo `SUPABASE_DB_SCHEMA=consoft_web`, `SUPABASE_STORAGE_BUCKET=consoft-media`, `LEGACY_DATA_ROOT=D:/Workspace/consoft`), Production Env Guard (`src/lib/env.ts`) và quy ước migration tại `supabase/migrations/0000_readme.md`.
- **Tác động Production DB:** Chưa có migration SQL nào được chạy; Production `consoft.vn` hiện tại hoàn toàn không bị tác động.
- **Lưu ý bảo mật cho Ops:** Sau khi cutover nên đổi mật khẩu Plesk, đổi mật khẩu MySQL `consoft_dbuser` và đóng truy cập công khai cổng `3306` trên server Windows cũ.
