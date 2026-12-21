---
description: Dựng một trang công khai mới chuẩn 3 lớp, đúng Design Tokens CIC và song ngữ VI/EN
---
# /new-page <route-url>

1. Đọc `docs/01-sitemap.md` và `docs/templates/ui-templates-matrix.md` để xác định Template (`T01..T10`), `HeaderVariant` (`transparent | navy | light`) và route đối ứng VI/EN.
2. Đảm bảo các `service` cần dùng đã tồn tại.
3. Tạo `src/app/<route>/page.tsx` là **Server Component**, tách phần tương tác sang Client Component nhỏ (`<= 300 dòng`), xuất `generateMetadata` đầy đủ (`title`, `description`, `alternates.canonical`, `alternates.languages`).
4. Dùng 100% Design Tokens CIC (`rounded-none`, `brand-primary`, `brand-navy`, font `Noto Sans`), logo CIC Since 1990.
5. Chạy `/visual-audit` trên Desktop (`1440px`) và Mobile (`375px`).
6. Chạy `/before-commit`.
