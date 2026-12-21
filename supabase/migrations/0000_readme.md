# Supabase / PostgreSQL Migrations (`consoft_web`)

Toàn bộ SQL migration của dự án **bắt buộc cô lập 100% trong schema `consoft_web`**.
Tuyệt đối không sửa/xóa bảng thuộc `public.*`, `auth.*` hay `altus_web.*`.

Migration SQL (`0001..0006`) sẽ được triển khai ở **Phase 3** theo đặc tả `docs/02-data-model.md`.
Mọi thay đổi file trong thư mục này bắt buộc ghi nhận vào `docs/11-nhat-ky-update-production.md`.
