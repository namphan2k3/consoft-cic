# Module Doc – ETL Dữ Liệu Di Sản & Proxy Media Cục Bộ (`ADR-008`)

> Tài liệu riêng cho phân hệ **Task 2.1 (ETL Pipeline)** và **Task 2.2 (3-Layer Repositories)**.

## 1. Script ETL (`scripts/etl-legacy-to-mock.py`)
- **Đầu vào (chỉ đọc):** `D:\Workspace\consoft\db\consoft_db.sql` (MySQL 5.7 UTF-8 dump).
- **Đầu ra (`src/mocks/data/*.json` — tổng 43,99 MB UTF-8 sạch):**

| File JSON | Nguồn MySQL | Số bản ghi | Ghi chú làm sạch |
| :--- | :--- | ---: | :--- |
| `categories.json` | `product_categories` | 67 | Giữ cây `parentId` & cờ `showProductsInMenu`; đánh dấu **`test` (`231`)** và **`abc` (`239`)** là `draft` |
| `products.json` | `products` | 284 | Giải mã byte-accurate PHP `serialize()` ở `properties` (`banner`, `vn_files`, `en_files`, `download`); bỏ dấu backtick thừa ở SEO title SAP2000; 7 SP `home=1` (trang chủ lấy top 6) |
| `product-features.json` | `factories` | 518 | Giải mã PHP `serialize()` ở `properties` thành `subTabs` (`title`, `imageUrl`, `caption`, `titleEn`, `captionEn`). SAP2000: 12 mục `published` + 2 `subTabs` |
| `article-categories.json` | `categories` | 6 | `id=1` (Tin tức), 5 mục còn lại cho cột `Giới thiệu` Footer |
| `articles.json` | `articles` | 398 | Song ngữ `vn_*`/`en_*`, gỡ HTML unsafe |
| `pages.json` | `static_pages` | 3 | **Gỡ bỏ `<script>` PureChat** ở `id=45` (`footer` HN/HCM) |
| `banners.json` | `ads` (`gid=2,8`) | 19 | **8 Hero slides `published`** + **1 inner banner `published`** |
| `partners.json` | `partners` | 45 | Ưu tiên ảnh `uploads/partners/a_*` |
| `supports.json` | `supports` | 7 | Chia vùng `north` / `south`, thay Skype/Yahoo bằng SĐT/Zalo/Email |
| `settings.json` | `configs.general` + HN/HCM | 17 keys | **Loại bỏ tuyệt đối `configs.email_acount` và `captcha_secret_key`** |
| `leads.json` | `contacts` | 2.509 | **Lọc 211 dòng spam** (gồm dòng CESU-8 `1315`), chuẩn hóa UTF-8 |
| `redirects.json` | Tự sinh từ published | 677 | Bao phủ 100% URL `.html` của categories, products, articles |

- **Kiểm chứng an toàn:** **`0` thẻ `<script>`** rò rỉ trong toàn bộ 12 file JSON.

## 2. Cơ Chế Tải Dữ Liệu & Media Không Nhân Bản 2,3 GB (`ADR-008`)
- **`src/lib/mock-loader.ts`:** Đọc JSON bằng `fs.readFileSync` + cache bộ nhớ (`Map`) ở tầng `server-only`, **không** import tĩnh JSON vào Webpack bundle.
- **`src/app/uploads/[...path]/route.ts`:** Phục vụ ảnh/PDF cũ trực tiếp chỉ đọc từ `${LEGACY_DATA_ROOT}/httpdocs/uploads` (chặn path traversal `..`, chặn đuôi thực thi `.php`/`.asp`/`.ini`/`.config`/`.htaccess`, trả đúng `Content-Type` + `X-Content-Type-Options: nosniff`). Sang Phase 3 sẽ đồng bộ media lên `consoft-media`.

## 3. Tầng Service (`src/features/<entity>/`)
9 thực thể đã đủ 5 file chuẩn (`schema.ts`, `repository.ts`, `mock.repo.ts`, `db.repo.ts` stub, `service.ts`) và đăng ký tại `src/lib/repo-factory.ts`:
`categories`, `products`, `articles`, `pages`, `banners`, `partners`, `supports`, `settings`, `leads` (+ Route Handler `POST /api/leads`).
