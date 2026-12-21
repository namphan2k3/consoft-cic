# Module Doc – Đồng Bộ Media (`consoft-media`) & Bảo Vệ API Leads

## 1. Dual-Mode Media Proxy (`/uploads/[...path]`)
- Logic xác thực dùng chung tại `src/lib/media-storage.ts`: chặn `..`, null byte, dấu `\`, `/` trong segment và chặn các đuôi file nguy hiểm (`.php`, `.phtml`, `.asp`, `.aspx`, `.exe`, `.msi`, `.bat`, `.sh`, `.ini`, `.htaccess`).
- **Chế độ `mock` (mặc định):** phục vụ chỉ đọc từ `${LEGACY_DATA_ROOT}/httpdocs/uploads` (`ADR-008`).
- **Chế độ `db` (`DATA_SOURCE_MEDIA=db` + `SUPABASE_URL`):** chuyển hướng `302` sang URL công khai `${SUPABASE_URL}/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/...`.

## 2. Script Kiểm Toán & Đồng Bộ Media (`scripts/media-audit-and-sync.mjs`)
- `npm run media:audit`: quét toàn bộ tham chiếu `/uploads/...` trong `src/mocks/data/*.json`, đối chiếu thực tế trên đĩa, bỏ qua URL vendor ngoài domain (`708` refs) và bộ cài lớn (`.exe`, `.zip`, `.rar`, `.7z`, `.msi`, `.dmg`), thống kê số file đang dùng / thiếu / tổng dung lượng MB.
- **Kết quả kiểm toán thực tế (2026-12-21):** **3.784** refs nội bộ → **3.758** file có sẵn (**779,76 MB**), bỏ qua **22** link bộ cài, chỉ còn **4** file cũ thực sự thiếu trên đĩa (`autocad-2017(1).png`, `civil-3D-2017(1).png`, `files/1651818526_fs_plaxis_2d_matrix_ltr_en_lr.pdf`, `sap2000_GUI.jpg`).
- `npm run media:sync`: upload lên bucket `consoft-media` và ghi metadata (`object_path`, `legacy_path`, `mime_type`, `size_bytes`, `sha256`) vào `consoft_web.media_assets`.

## 3. Gia Cố Bảo Mật `POST /api/leads`
- `src/lib/rate-limit.ts`: sliding-window rate limiter theo IP (mặc định 8 request / 10 phút / IP, trả `429` kèm header `Retry-After`).
- `src/lib/lead-notifications.ts`:
  - `verifyTurnstileToken`: xác thực Cloudflare Turnstile khi biến `TURNSTILE_SECRET_KEY` được cấu hình.
  - `notifyNewLead`: ghi structured log `lead.created` non-blocking, kiểm tra cờ `SMTP_HOST`/`SMTP_FROM` mà không hardcode bất kỳ tài khoản SMTP hay email nào.
- Vẫn giữ honeypot `website` + Zod validation trong `src/features/leads/service.ts`.
