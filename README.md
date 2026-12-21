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

## Tài nguyên & Nhận diện
- Màu thương hiệu: Đồng bộ 100% theo `cic-web` (`#EA580C` Orange & `#0B1B36` Deep Navy).
- Logo chính thức: `public/assets/cic-logo-since-1990.png` (**CIC Since 1990**).
- Database đích: PostgreSQL cô lập schema `consoft_web` + Storage `consoft-media`.
- Kho di sản chỉ đọc: `D:\Workspace\consoft` (tuyệt đối không đưa file bộ cài `.exe`/`.zip` lớn vào Git).
