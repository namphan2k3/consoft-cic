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
- **Cấp 1 (URL chi tiết riêng):** `products`, `articles`, `pages` → có `seoTitle`, `seoDescription`, `seoKeywords`, Canonical, `hreflang` (`vi` / `en`), JSON-LD (`Product`, `Article`, `BreadcrumbList`).
- **Cấp 2 (Danh mục):** `categories`, `article_categories` → có `<AdminSeoBox />` phục vụ trang chuyên mục.
- **Cấp 3 (Bản ghi con / khối dùng chung):** `product_tabs`, `banners`, `partners`, `supports` → không có SEO box thừa; đóng góp qua Semantic HTML.
- **Bảo toàn SEO 2017–2026:** Toàn bộ URL `.html` cũ được ánh xạ 301 Redirect sang đường dẫn sạch mới (`docs/01-sitemap.md`).
