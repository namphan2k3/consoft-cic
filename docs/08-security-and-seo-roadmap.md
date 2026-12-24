# 08. Lộ Trình Bảo Mật Zero-Trust & SEO 3 Cấp

## 1. Bảo Mật Zero-Trust
- **Khắc phục lỗ hổng từ hệ thống cũ (`consoft.vn`):**
  - Không lưu thông tin DB trong web root (`define.php` cũ) — toàn bộ biến nhạy cảm nằm trong `.env.local` / secret manager.
  - Gỡ bỏ hoàn toàn CAPTCHA session tự viết & thư viện PHP cũ (`phpmailer`, `timthumb.php`, `ckfinder`).
  - Không migrate bảng `users` / mật khẩu cũ và bỏ cấu hình SMTP cũ (`email_acount`).
  - Làm sạch 100% HTML CKEditor di sản bằng sanitizer (loại bỏ `<script>` PureChat ở `static_pages.id=45`, `on*` handlers, `javascript:`).
- **Chốt chặn tự động:**
  - HTTP Security Headers (HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) tại `next.config.mjs`.
  - `npm run security:secrets` chặn `.env`, private key, token Supabase/AWS/GitHub/Gemini.
  - `requireAdminApiAuth(request, permission)` bắt buộc trên 100% `/api/admin/**` (trừ login) và `/api/upload`.

## 2. Phân Tầng SEO 3 Cấp
- **Cấp 1 (URL chi tiết riêng):** `products`, `articles`, `pages` → có `seoTitle`, `seoDescription`, `seoKeywords` (xuất thẻ `keywords`), Canonical, `hreflang` (`vi` / `en`), **Open Graph (`og:title`, `og:description`, `og:image`) + Twitter Card**, và JSON-LD (`Organization` / `WebSite` ở trang chủ, `SoftwareApplication` + `BreadcrumbList` ở sản phẩm, `Article` + `BreadcrumbList` ở tin tức) qua helper dùng chung `src/lib/seo-metadata.ts`.
- **Đồng bộ tiêu đề tab (`<title>`):**
  - Trang chủ (`/` & `/en`) đọc động `seoTitle` / `seoTitleEn` từ **Cài đặt chung** (`/admin/settings`) với `absoluteTitle: true` để khớp web cũ, không gắn thừa hậu tố `| CIC Consoft`.
  - Trang Liên hệ (`/lien-he` & `/en/contact`) đọc động `seo.title` từ trang tĩnh `contact`.
  - Các trang con giữ hậu tố `| CIC Consoft` qua `layout.tsx`, nhưng tự động dùng `title.absolute` khi tiêu đề đã chứa `CIC` hoặc `Consoft` (tránh lặp thương hiệu).
  - `normalizeSeoTitle()` loại bỏ ký tự ẩn (`\u200B`–`\u200D`, `\uFEFF`) và khoảng trắng thừa; fallback tên công ty trong `site.ts` giữ đúng chữ hoa/thường thay vì IN HOA toàn bộ.
- **Cấp 2 (Danh mục):** `categories`, `article_categories` → có `<AdminSeoBox />` phục vụ trang chuyên mục kèm Open Graph/Twitter Card & `keywords`.
- **Cấp 3 (Bản ghi con / khối dùng chung):** `product_tabs`, `banners`, `partners`, `supports` → không có SEO box thừa; đóng góp qua Semantic HTML.
- **Sitemap & Robots đầy đủ (`src/app/sitemap.ts`, `src/app/robots.ts`):** xuất đầy đủ URL song ngữ VI/EN cho sản phẩm, danh mục, tin tức (kèm `lastmod` từ `publishedAt`), bài Giới thiệu và trang tĩnh tùy biến.
- **Bảo toàn SEO 2017–2026:** Toàn bộ URL `.html` cũ được ánh xạ 301 Redirect sang đường dẫn sạch mới (`docs/01-sitemap.md`).

## 3. Chính Sách Nhúng `<iframe>` An Toàn (Chỉ 3 Nguồn)
- Chỉ cho phép nhúng từ **YouTube** (`youtube-nocookie.com/embed/...`), **Google Maps** (`google.com/maps/embed`, `maps.google.com/maps?...output=embed`) và **Facebook** (`facebook.com/plugins/(video|post|page).php`).
- Thực thi đồng bộ ở cả 3 tầng: dialog **Nhúng** trong `RichTextEditor` (`parseSafeEmbedInput`), sanitizer server-side (`sanitizeHtml`) và CSP `frame-src` tại `next.config.mjs`. Mọi nguồn khác (Vimeo, TikTok, domain lạ, `javascript:`) bị chặn hoàn toàn.
