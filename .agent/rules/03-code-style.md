# Rule 03 – Quy Ước Code & Design Tokens CIC (`consoft-web`)

## 1. Đặt tên & Giới hạn kích thước
- Tên file/thư mục: `kebab-case`. Component: `PascalCase`. Hàm/biến: `camelCase`.
- Giới hạn cứng: Mọi file `.ts` / `.tsx` trong `src/**` **không vượt quá 450 dòng** (ưu tiên `< 300 dòng`). Cấm gộp nhiều lệnh trên 1 dòng để lách luật.
- Mặc định mọi `page.tsx` và section tĩnh là **Server Component**; chỉ tách phần tương tác sang Client Component nhỏ có `"use client"`.

## 2. Design Tokens CIC & Kế Thừa Bố Cục `consoft.vn`
- **Hình khối sắc cạnh:** Storefront dùng `rounded-none` cho nút, thẻ, input, select và khung ảnh.
- **Giữ đúng anatomy `consoft.vn`:** Header 2 tầng (Utility trắng + Sticky nav `bg-brand-navy` có dropdown 3 cấp không chồng lấp), Hero slider, lưới SP nổi bật 3×2 (không dùng hiệu ứng ẩn row 2 kiểu WOW.js cũ), chi tiết SP 7 tab có scrollspy, dải Khách hàng marquee, Footer 4 cột HN+HCM và Drawer Hotline nổi bên phải.
- **Màu sắc chuẩn token (Cấm gõ hex cứng `#EA580C`, `#C2410C`, `#0B1B36`, `#060F20`, `#F8FAFC`, `#E2E8F0` trong `.tsx`):**
  - Nhấn thương hiệu CIC Orange: `bg-brand-primary` / `text-brand-primary` / `border-brand-primary` (`#EA580C`), hover `brand-primary-hover` (`#C2410C`), nền nhạt `brand-primary-light` (`#FFF7ED`).
  - Xanh Navy chủ đạo: `text-brand-navy` / `bg-brand-navy` (`#0B1B36`), Footer `bg-brand-footer` (`#060F20`).
  - Nền & viền: `bg-white`, `bg-surface-soft` (`#F8FAFC`), `bg-surface-editorial` (`#F1F5F9`), `border-line` (`#E2E8F0`), `border-line-input` (`#CBD5E1`).
  - Chữ nội dung: `text-ink-primary` (`#0F172A`), `text-ink-body` (`#475569`), `text-ink-muted` (`#64748B`).
- **Logo:** Chỉ dùng `siteConfig.logos.primary` (`public/assets/cic-logo-since-1990.png`) hoặc `siteConfig.logos.padded`.

## 3. Chất lượng, Đa ngôn ngữ & SEO
- TypeScript `strict: true`, cấm dùng `any` (dùng `unknown` + Zod).
- Mọi nhãn giao diện dùng chung phải hỗ trợ cả `vi` và `en` qua từ điển i18n, không hardcode chuỗi Việt duy nhất trong layout chung.
- Mọi trang công khai xuất `metadata` / `generateMetadata` đầy đủ (`title`, `description`, `alternates.canonical`, `alternates.languages` cho `vi`/`en`).
