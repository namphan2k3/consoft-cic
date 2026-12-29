# 12. Hướng Dẫn DevOps: Cutover & Seed Đầy Đủ Dữ Liệu Lên Production (`consoft.vn`)

> [!WARNING]
> **Cơ sở dữ liệu Supabase `consoft_web` hiện tại CHỈ LÀ DB DEMO / STAGING.**
> Toàn bộ dữ liệu trên DB demo phục vụ kiểm thử và nghiệm thu chức năng. Trước khi Go-Live chính thức lên `https://consoft.vn`, DevOps bắt buộc tạo/trỏ tới **DB Production tách biệt** và thực hiện đầy đủ các bước dưới đây.

> **Quy ước bảo mật:** Tuyệt đối không commit tệp `.env`, `.env.local`, khóa bí mật, mật khẩu SMTP, `RECAPTCHA_SECRET_KEY` hay file dump `.sql` lên Git.

---

## 1. Tiền Điều Kiện (Prerequisites)

- **Runtime:** Node.js `>= 20`, npm `>= 10`, Python `>= 3.10` (chỉ cần khi chạy lại ETL từ dump SQL gốc).
- **Cơ sở dữ liệu Production:** PostgreSQL / Supabase project Production riêng biệt. Toàn bộ bảng ứng dụng được cô lập trong schema **`consoft_web`** (không tác động `public`, `auth` hay schema khác).
- **Storage Bucket Production:** Tạo bucket tên **`consoft-media`** trên Supabase Storage (hoặc cấu hình theo biến `SUPABASE_STORAGE_BUCKET`), bật quyền **Public Read** để khách ngoài website xem được ảnh và tải PDF.
- **Tài nguyên di sản (chỉ đọc):**
  - Bản dump MySQL mới nhất: `${LEGACY_DATA_ROOT}/db/consoft_db.sql`
  - Thư mục tệp tải lên gốc: `${LEGACY_DATA_ROOT}/httpdocs/uploads/`

---

## 2. Cấu Hình Biến Môi Trường Production

Thiết lập các biến sau trên hạ tầng deploy (Vercel / Docker / PM2 / Secret Manager) và `.env.production` cục bộ khi chạy lệnh seed:

| Nhóm | Biến môi trường | Giá trị / Ghi chú Production |
| :--- | :--- | :--- |
| **Nguồn dữ liệu** | `DATA_SOURCE` | `db` |
| | `DATA_SOURCE_MEDIA` | `db` *(chỉ bật sau khi đã chạy xong Bước 5 `media:sync`)* |
| | `NEXT_PUBLIC_SITE_URL` | `https://consoft.vn` *(để link trong email thông báo và sitemap trỏ đúng domain thật)* |
| | `LEGACY_DATA_ROOT` | Đường dẫn thư mục backup chỉ đọc khi chạy ETL / sync media |
| **Database & Storage** | `SUPABASE_DB_SCHEMA` | `consoft_web` |
| | `SUPABASE_STORAGE_BUCKET` | `consoft-media` |
| | `DATABASE_URL` | Connection string PostgreSQL **Production** (pooler cổng `5432`) |
| | `SUPABASE_URL` | URL project Supabase **Production** |
| | `NEXT_PUBLIC_SUPABASE_URL` | Giống `SUPABASE_URL` |
| | `SUPABASE_ANON_KEY` | Anon key của project **Production** |
| | `SUPABASE_SERVICE_ROLE_KEY` | Service Role key (chỉ dùng phía Server & CLI seed — **không** thêm tiền tố `NEXT_PUBLIC_`) |
| **Bảo mật CMS** | `ADMIN_SESSION_SECRET` | Chuỗi ngẫu nhiên **mới** tối thiểu `32` ký tự (`openssl rand -hex 32`) |
| **Email SMTP** | `SMTP_HOST` | Máy chủ SMTP (của web cũ: `smtp.gmail.com`) |
| | `SMTP_PORT` | `587` |
| | `SMTP_SECURE` | `false` *(dùng STARTTLS trên cổng `587`; đặt `true` nếu cổng `465`)* |
| | `SMTP_USER` | Tài khoản email gửi thư (lấy từ cấu hình vận hành hiện hành) |
| | `SMTP_PASS` | App Password SMTP (tuyệt đối không lưu Git) |
| | `SMTP_FROM` | Địa chỉ email người gửi (From) |
| | `SMTP_FROM_NAME` | `No Reply - Consoft CIC` |
| | `LEAD_NOTIFICATION_EMAIL` | Email nhận thông báo khi có khách gửi form (có thể nhiều email cách nhau bằng dấu phẩy; có thể chỉnh lại sau trong `/admin/settings`) |
| **Google reCAPTCHA v2** | `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | Site key Google reCAPTCHA v2 đã đăng ký domain `consoft.vn` |
| | `RECAPTCHA_SECRET_KEY` | Secret key tương ứng (chỉ dùng phía Server) |

*(Biến tùy chọn: `TURNSTILE_SECRET_KEY` chỉ cần nếu sau này chuyển sang Cloudflare Turnstile.)*

---

## 3. Làm Mới Dữ Liệu ETL (Chỉ Cần Nếu Web Cũ Có Phát Sinh Dữ Liệu Mới)

Nếu từ ngày `2026-12-21` đến lúc Cutover có thêm sản phẩm, bài viết, video, liên hệ hoặc tài khoản mới trên web cũ:

1. Xuất lại dump mới nhất đè vào `${LEGACY_DATA_ROOT}/db/consoft_db.sql` và đồng bộ bổ sung tệp mới vào `${LEGACY_DATA_ROOT}/httpdocs/uploads/`.
2. Chạy ETL để tái tạo toàn bộ JSON sạch (`src/mocks/data/*.json`):
   ```bash
   python scripts/etl-legacy-to-mock.py
   ```
   Script tự động:
   - Giữ đủ song ngữ VI/EN và giải mã `products.watch` (nhiều video YouTube trên **14** sản phẩm).
   - Loại bỏ thẻ `<script>` độc hại / PureChat cũ.
   - Lọc bỏ **211** thư rác bot khỏi bảng `contacts` (giữ `2.509` liên hệ sạch).
   - Đọc `leadNotificationEmail` từ `configs.general` (không lấy mật khẩu `email_acount` hay `captcha_secret_key`).
3. Kiểm toán lại tệp media:
   ```bash
   npm run media:audit
   ```

---

## 4. Chạy Migration & Seed Đầy Đủ Database Production

### Phương án A (Nhanh nhất — chỉ cần Repo Git + `.env` Demo)
Do DB Demo hiện tại đã có **đủ 12/12 bảng nội dung** lẫn **cả 5 tài khoản quản trị (`admin_users`)** và kho **3.758 ảnh/PDF (`public/uploads/`)** đã nằm sẵn trên Git, DevOps chỉ cần clone thẳng schema `consoft_web` sang DB Production (không cần file `consoft_db.sql` hay `LEGACY_DATA_ROOT`):

```bash
# Clone 100% schema consoft_web (12 bảng dữ liệu + 5 tài khoản admin_users giữ nguyên mật khẩu)
pg_dump --schema=consoft_web --no-owner --no-privileges "$DEMO_DATABASE_URL" | psql "$PROD_DATABASE_URL"

# Đối soát số lượng bản ghi 12/12 bảng
DATABASE_URL="$PROD_DATABASE_URL" npm run db:verify:parity
```

*(Lưu ý: với `DATA_SOURCE_MEDIA=mock`, Next.js phục vụ trực tiếp toàn bộ `3.758` tệp từ `public/uploads/` đi kèm trong repo. Nếu muốn chuyển ảnh/PDF sang Supabase Storage CDN `consoft-media`, chạy tùy chọn `npm run media:sync` — script tự đọc từ `public/uploads/` khi không có `LEGACY_DATA_ROOT` — rồi mới bật `DATA_SOURCE_MEDIA=db`.)*

### Phương án B (Seed mới từ đầu từ `consoft_db.sql`)
Thực hiện tuần tự đúng **4 lệnh** sau trên môi trường đã trỏ `DATABASE_URL` tới **DB Production**:

```bash
# Bước 4.1: Áp dụng 7 SQL migrations (0001..0007) cô lập schema consoft_web + bật RLS
npm run db:migrate

# Bước 4.2: Seed đủ 12 bảng nội dung (categories, products, product_features, article_categories,
#           articles, pages, banners, partners, supports, site_settings, leads, redirects)
npm run db:seed:legacy

# Bước 4.3: Seed đủ 4 tài khoản quản trị cũ giữ nguyên mật khẩu gốc
#           (@vananh, @admin, @nguyenthanhtu, @tuandinh -> lưu dạng legacy-md5$ tự nâng cấp scrypt$)
npm run db:seed:legacy-users

# Bước 4.4: Đối soát số lượng bản ghi 12/12 bảng (bắt buộc báo PASSED — 100% row count parity)
npm run db:verify:parity
```

### Số lượng đối chuẩn tối thiểu (theo bản dump hiện hành)
| Bảng (`consoft_web.*`) | Số dòng chuẩn | Ghi chú |
| :--- | ---: | :--- |
| `categories` | `67` | Đủ 100% danh mục phần mềm |
| `products` | `284` | Đủ 100% (kèm 14 SP multi-video `watch`) |
| `product_features` | `476` | Bỏ 42 dòng mồ côi của SP đã xóa trên DB cũ |
| `article_categories` | `6` | Đủ 100% chuyên mục tin tức & giới thiệu |
| `articles` | `398` | Đủ 100% bài viết |
| `pages` | `3` | `contact`, `footer`, `hotline` |
| `banners` | `19` | Bỏ 1 banner thuộc nhóm quảng cáo đã tắt |
| `partners` | `45` | Đủ 100% logo khách hàng/đối tác |
| `supports` | `7` | Đủ 100% nhân viên hỗ trợ Bắc/Nam |
| `site_settings` | `1` | Cấu hình chung + `leadNotificationEmail` |
| `leads` | `2.509` | Đã lọc 211 thư rác bot từ 2.720 dòng cũ |
| `redirects` | `677` | Đủ 100% chuyển hướng `.html` SEO cũ |
| `admin_users` | `>= 4` | 4 tài khoản cũ (script **không** ghi đè mật khẩu đã nâng cấp `scrypt$`) |

*(Tùy chọn: nếu cần tạo thêm tài khoản kỹ thuật riêng ngoài 4 tài khoản cũ, chạy `npm run admin:create-user` — **không** dùng lại mật khẩu demo trên Production.)*

---

## 5. Đồng Bộ Kho Media Cũ (`uploads/`) Lên Storage Production

### Số liệu kiểm toán thực tế (`npm run media:audit`)
- **Tổng tham chiếu cục bộ:** `3.784` (đã tự bỏ qua `708` URL `/uploads/` của trang hãng thứ ba).
- **Tệp media hợp lệ cần đồng bộ:** **`3.758` tệp (`779,76 MB`)** — ảnh `.jpg/.png/.webp/.gif/.svg`, tài liệu `.pdf`, `.mp4`.
- **Bộ cài nặng bị bỏ qua có chủ đích:** **`22` tệp** (`.exe`, `.zip`, `.rar`, `.7z`, `.msi`, `.dmg`...) — script `media-audit-and-sync.mjs` bỏ qua để tránh quá tải Supabase Storage và chính sách file size limit.
- **Tệp đã thiếu sẵn từ bản backup web cũ (không phải lỗi sync):** **`4` tệp**:
  1. `/uploads/autocad-2017(1).png`
  2. `/uploads/civil-3D-2017(1).png`
  3. `/uploads/files/1651818526_fs_plaxis_2d_matrix_ltr_en_lr.pdf`
  4. `/uploads/sap2000_GUI.jpg`

### Các bước thực hiện
1. Đảm bảo bucket `consoft-media` đã tạo ở chế độ Public Read và `.env` có đủ `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `LEGACY_DATA_ROOT`.
2. Chạy đồng bộ toàn bộ `3.758` tệp media (tự động SSL cho remote PostgreSQL và upsert metadata vào `consoft_web.media_assets`):
   ```bash
   npm run media:sync
   ```
   *(Nên chạy từ máy/server có băng thông ổn định; script chạy upsert idempotent nên có thể chạy lại nếu đứt mạng giữa chừng.)*
3. **Với `22` tệp bộ cài nặng (`.exe`/`.zip`/`.rar`...):** tải lên kho lưu trữ ngoài (Cloudflare R2 / S3 / Google Drive / CDN riêng của CIC) rồi cập nhật lại đường dẫn tải trong mục **Tài liệu & Bộ cài** của sản phẩm tương ứng trong CMS (`/admin/products/[id]`).
4. Sau khi đồng bộ xong, bật **`DATA_SOURCE_MEDIA=db`** trên Production để mọi request `/uploads/[...path]` tự động `302` redirect về Supabase Storage CDN.

---

## 6. Kiểm Tra Hậu Kiểm (Post-Cutover Smoke Test) & Các Lưu Ý Còn Lại

- [ ] **Trang công khai:** mở `/`, `/en`, `/san-pham/csi/sap2000`, `/san-pham/csi/etabs` (tab Video hiện iframe), `/tin-tuc`, `/lien-he`.
- [ ] **Media Storage:** kiểm tra ảnh & PDF `/uploads/...` trả `302` về bucket `consoft-media` và tải `200`.
- [ ] **Email SMTP:** đăng nhập `/admin/settings` → xác nhận `Email nhận thông báo` đúng người phụ trách → bấm **Kiểm tra kết nối SMTP** báo xanh → gửi thử 1 liên hệ kiểm chứng nhận đủ 2 mail (quản trị viên + tự động xác nhận cho khách), sau đó xóa lead test trong `/admin/leads`.
- [ ] **Google reCAPTCHA v2:** kiểm tra trên domain thật `https://consoft.vn` ô tick xác nhận hiện bình thường (không còn thông báo sai tên miền như trên `localhost`).
- [ ] **Tài khoản quản trị cũ:** xác nhận nhân sự CIC đăng nhập được bằng `username` (`vananh`, `admin`, `nguyenthanhtu`, `tuandinh`) kèm mật khẩu cũ; kiểm tra cột `password_hash` tự nâng cấp từ `legacy-md5$` sang `scrypt$`.
- [ ] **SEO & Redirects:** kiểm tra ngẫu nhiên vài URL `.html` cũ (vd: `/csi.html`, `/lien-he.html`, link bài viết cũ) trả `301`/`308` đúng đích; kiểm tra `/sitemap.xml` và `/robots.txt`.
- [ ] **Google Analytics (tùy chọn):** mã cũ `UA-65253344-4` (Universal Analytics) đã ngừng hoạt động từ `07/2023` nên không mang sang. Nếu CIC cấp mã **GA4 (`G-XXXXXXXXXX`)**, gắn vào `src/app/layout.tsx` và mở allowlist CSP tương ứng (nếu cần).
- [ ] **Bảo mật hạ tầng cũ sau Cutover:** đổi mật khẩu Plesk, đổi mật khẩu MySQL `consoft_dbuser`, khóa cổng `3306` công khai trên server Windows cũ, và thu hồi/xóa dữ liệu ở **DB Demo** nếu không dùng tiếp.

---

## 7. Rollback Nhanh

- Nếu cần rollback ứng dụng: trỏ DNS / reverse proxy về bản release trước đó hoặc giữ song song server cũ ở chế độ read-only ít nhất **48–72 giờ** sau khi chuyển DNS.
- Mọi thao tác dữ liệu của web mới hoàn toàn cô lập trong schema `consoft_web` và không chạm vào DB MySQL gốc của `consoft.vn`.
