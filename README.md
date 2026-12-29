# CIC Consoft Web (`consoft.vn`)

Nền tảng Website B2B & Dynamic CMS thế hệ mới cho **CÔNG TY CỔ PHẦN CÔNG NGHỆ VÀ TƯ VẤN CIC** (*"Nhịp bước cùng công nghệ."*), chuyển đổi từ hệ thống CodeIgniter PHP/MySQL cũ (`D:\Workspace\consoft`) sang kiến trúc chuẩn **Next.js 14 + TypeScript `strict` + Tailwind CSS + PostgreSQL (`consoft_web`)**.

## Bắt đầu nhanh
1. Đọc [`AGENTS.md`](./AGENTS.md) và [`docs/00-bat-dau-tu-day.md`](./docs/00-bat-dau-tu-day.md).
2. Sao chép `.env.example` thành `.env.local` (mặc định `DATA_SOURCE=mock`, cổng `3030`).
3. Cài đặt và chạy:
   ```bash
   npm install
   npm run dev
   ```
4. Cổng kiểm tra bắt buộc trước khi commit:
   ```bash
   npm run ci:gate
   npm run build
   ```

## Triển khai Production (DevOps)
- **Runbook cắt chuyển & seed dữ liệu đầy đủ:** [`docs/12-huong-dan-devops-cutover-production.md`](./docs/12-huong-dan-devops-cutover-production.md)
- **Nhật ký thay đổi Production (`consoft_web`):** [`docs/11-nhat-ky-update-production.md`](./docs/11-nhat-ky-update-production.md)
- Lưu ý quan trọng:
  - DB Supabase `consoft_web` hiện tại **chỉ là DB Demo/Staging**. DevOps có thể clone **100% 12 bảng nội dung + cả 5 tài khoản quản trị (`admin_users`)** từ `DATABASE_URL` Demo sang DB Production bằng `pg_dump --schema=consoft_web --no-owner --no-privileges` (không cần `consoft_db.sql` hay `LEGACY_DATA_ROOT`), hoặc chạy seed mới từ đầu theo Runbook.
  - Toàn bộ **3.758 tệp ảnh & PDF đang sử dụng (`779,76 MB`)** đã được đưa sẵn vào `public/uploads/` trên Git (bỏ `22` bộ cài `.exe/.zip/.rar` nặng do giới hạn `100 MB/tệp` của GitHub). `npm run media:sync` là tùy chọn nếu muốn đẩy sang Supabase Storage CDN (`consoft-media`).
  - Các route dùng dữ liệu DB và `/sitemap.xml` đều đặt `dynamic = "force-dynamic"` nên `next build` / Docker build không cần kết nối DB sống.
  - Trên máy CI có `>= 4 GB RAM`, có thể bỏ `workerThreads: false, cpus: 1` trong `next.config.mjs` để tăng tốc `next build`.

## Tài nguyên & Nhận diện
- Màu thương hiệu: Đồng bộ 100% theo `cic-web` (`#EA580C` Orange & `#0B1B36` Deep Navy).
- Logo chính thức: `public/assets/cic-logo-since-1990.png` (**CIC Since 1990**).
- Database đích: PostgreSQL cô lập schema `consoft_web` + Storage `consoft-media`.
- Kho di sản chỉ đọc: `D:\Workspace\consoft` (tuyệt đối không đưa file bộ cài `.exe`/`.zip` lớn vào Git).
