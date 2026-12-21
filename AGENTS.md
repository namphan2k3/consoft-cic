# AGENTS.md – Hiến Pháp & Quy Chuẩn Bắt Buộc Cho AI (`consoft-web` / CIC)

File này được nạp tự động vào ngữ cảnh ở **mọi lượt làm việc**. AI bắt buộc tuân thủ 100% các quy tắc dưới đây trước khi viết code, tạo commit hoặc báo cáo hoàn thành.

---

## 0. Kỷ Luật Kế Hoạch & Ghi Log 3 Tầng Bắt Buộc (Mandatory Plan & Logging Rule)
1. **Đọc ngữ cảnh trước khi chạm code:** Trước mỗi task, bắt buộc kiểm tra `docs/04-task-board.md`, `docs/05-quyet-dinh.md` và mục mới nhất trong `docs/07-nhat-ky-lam-viec.md`.
2. **Không code khi chưa có Plan cho hạng mục lớn:** Mọi phân hệ mới (ETL dữ liệu di sản, Storefront nhóm trang, Database Migration `consoft_web`, Module CMS) phải có kế hoạch chi tiết trong `docs/superpowers/plans/` trước khi thực thi.
3. **BẮT BUỘC ghi Nhật ký Phiên Làm Việc (`docs/07-nhat-ky-lam-viec.md`) ở MỌI lượt hoàn thành task:**
   - Chèn mục mới lên đầu Phần 2 theo định dạng `## [YYYY-MM-DD HH:mm] – <Tên Task / Phase>` gồm: *Phạm vi thay đổi*, *Danh sách file tạo/sửa*, *Kết quả chạy `npm run ci:gate` & Visual Audit*, *Việc tiếp theo / Lưu ý bàn giao*.
4. **BẮT BUỘC ghi Nhật ký Update Production (`docs/11-nhat-ky-update-production.md`)** bất cứ khi nào có thay đổi chạm tới:
   - Database / SQL Migration (`supabase/migrations/**`), Auth / RBAC, Biến môi trường (`.env.example`), Storage (`consoft-media`), ETL Production hoặc Script vận hành/deploy (`scripts/**`).
   - Toàn bộ SQL Production bắt buộc cô lập 100% trong schema **`consoft_web`** (tuyệt đối không đụng `public.*`, `auth.*`, `altus_web.*`, không chạy `--reset` hay `--seed` đè dữ liệu thật).

---

## 1. Kiến Trúc 3 Lớp Bất Biến (`UI → service → repository → mock | db`)
- **Luồng dữ liệu duy nhất:**
  `src/app/**` & `src/components/**` → `src/features/<entity>/service.ts` → `repository.ts` → `mock.repo.ts | db.repo.ts`.
- **CẤM TUYỆT ĐỐI** import `mock.repo`, `db.repo`, JSON mock (`src/mocks/data/*.json`) hoặc `@supabase/supabase-js` trực tiếp trong `src/app/**` hoặc `src/components/**` (được kiểm tra tự động bởi `tests/unit/governance.test.ts`).
- **Điểm chọn nguồn dữ liệu duy nhất:** `src/lib/repo-factory.ts` thông qua `DATA_SOURCE=mock|db` (hỗ trợ chuyển đổi từng phần qua `DATA_SOURCE_<ENTITY>=db`).
- **Chỉ hiển thị `status = "published"`** trên mọi trang công khai. Chế độ xem nháp (`?preview=1`) **bắt buộc xác thực phiên Admin hợp lệ trên Server Component**.
- **Quy chuẩn song ngữ VN/EN (`1 row = 1 entity`):** Tuyệt đối không tạo bảng `*_en`. Dữ liệu tiếng Anh lưu tại `en_data` JSONB hoặc các cột `*_en` đồng nhất trên cùng bản ghi, theo đúng schema Zod `camelCase`.
- **Quy trình thêm/sửa trường dữ liệu (`/add-field`):** Cập nhật đồng bộ theo chuỗi `docs/02-data-model.md` → `schema.ts` → `db.repo.ts` (`to<Entity>`) → `supabase/migrations/` → `src/mocks/data/*.json` → ETL/seed.

---

## 2. Giới Hạn Kích Thước File, Chống Hardcode & Bảo Toàn Di Sản
- **Giới hạn cứng `<= 450 dòng` cho mọi file `.ts` và `.tsx` trong `src/**`** (mục tiêu chuẩn `< 300 dòng`, tự động chặn bởi `tests/unit/governance.test.ts`).
  - **CẤM TUYỆT ĐỐI gộp dòng (Single-line Cramming)** bằng dấu `;` hoặc chuỗi JSX dài trên 1 dòng để lách luật đếm dòng.
- **Cấm Hardcode thông tin liên hệ & pháp nhân:** Mọi hiển thị Tên công ty, Slogan, Địa chỉ VG Building, Hotline, Điện thoại, Email trong `.tsx` bắt buộc đọc từ `siteConfig` (`src/config/site.ts`) hoặc `settingsService`.
- **Cấm Hardcode danh sách Slug điều hướng:** Menu sản phẩm, danh mục đa cấp và chuyên mục tin tức phải đọc động từ `service`.
- **Bảo toàn chỉ đọc kho di sản `D:\Workspace\consoft`:** Tuyệt đối không sửa/xóa file trong `D:\Workspace\consoft` và không đưa thư mục `legacy/` hay các bộ cài `.exe`/`.zip` lớn vào Git của `consoft-web`.

---

## 3. Hệ Thống Design Tokens Chuẩn CIC (`tailwind.config.ts` & `globals.css`)

### 3.1. Triết lý "Sharp Architectural Precision" + Nhận Diện CIC Since 1990
- Storefront sử dụng bố cục sắc cạnh, gọn gàng, chuyên nghiệp (`rounded-none` cho button, card, input, khung ảnh) kế thừa kỷ luật thị giác từ `ALTUS_Website`.
- **Tông màu thương hiệu bắt buộc theo `cic-web` (CẤM dùng lại màu cũ của `consoft.vn` và CẤM gõ mã Hex cứng trong `.tsx`):**
  - Cam CIC nhấn chính: `bg-brand-primary`, `text-brand-primary`, `border-brand-primary` (`#EA580C`); hover `brand-primary-hover` (`#C2410C`); active `brand-primary-active` (`#9A3412`); nền nhạt `brand-primary-light` (`#FFF7ED`); viền nhấn `brand-primary-border` (`#FDBA74`).
  - Xanh Navy CIC chủ đạo: `text-brand-navy`, `bg-brand-navy` (`#0B1B36`); navy nhạt `brand-navy-light` (`#152A4D`); nền Footer `bg-brand-footer` (`#060F20`).
  - Nền & bề mặt: Trắng `bg-white`, Xám nhạt `bg-surface-soft` (`#F8FAFC`), Nền khối biên tập `bg-surface-editorial` (`#F1F5F9`), Canvas tối `bg-surface-dark` (`#020617`).
  - Màu chữ: Chính `text-ink-primary` (`#0F172A`), Đoạn văn `text-ink-body` (`#475569`), Nhãn phụ `text-ink-muted` (`#64748B`), Placeholder `text-ink-subtle` (`#94A3B8`).
  - Đường viền: Mặc định `border-line` (`#E2E8F0`), Input `border-line-input` (`#CBD5E1`), Chia cột `border-line-divider` (`#F1F5F9`).
- **Logo chính thức:** Dùng logo **CIC Since 1990** tại `public/assets/cic-logo-since-1990.png` (bản gốc cắt sát) và `public/assets/cic-logo-since-1990-padded.png` (bản có khoảng đệm an toàn).
- **Font cục bộ duy nhất:** `Noto Sans` (`src/app/fonts/NotoSans-Regular.ttf`, `NotoSans-Bold.ttf`).
- **4 Cấp Nút Bấm Chuẩn:** `.btn-cic`, `.btn-cic-secondary`, `.btn-cic-white`, `.btn-cic-outline-white`.

### 3.2. Đồng Bộ Chế Độ Thanh Điều Hướng
1. **Top Utility Bar (nền trắng `bg-white`):** Logo **CIC Since 1990** + Tên công ty + 2 Hotline + Zalo + Ô tìm kiếm + Icon Facebook/YouTube.
2. **Sticky Navigation Bar (`bg-brand-navy` `#0B1B36` chữ trắng, active/hover nhấn `bg-brand-primary` `#EA580C`):** Icon Trang chủ + Tin tức + 6 danh mục gốc từ `categories` (`PM Kết cấu`, `Bentley`, `CAD-CAM`, `BIM Tools`, `Solutions`, `SP khác`) có menu đa cấp 3 tầng + Liên hệ + Bộ chuyển ngôn ngữ **VI / EN**.

### 3.3. Nguyên Tắc Kế Thừa Nhận Diện `consoft.vn` (Visual Identity Continuity — BẮT BUỘC)
- **Mục tiêu dự án:** Chuyển đổi tech stack sang Next.js 14 / TypeScript / PostgreSQL, thay đổi **logo sang CIC Since 1990** và **tông màu sang chuẩn CIC (`#EA580C` / `#0B1B36`)**, đồng thời sửa lỗi & làm sạch giao diện hiện đại hơn — **NHƯNG người dùng quen thuộc phải nhận ra ngay đây chính là website `consoft.vn`**.
- **Bắt buộc giữ nguyên cấu trúc nhận diện cốt lõi:**
  1. **Header 2 tầng** (Utility bar trắng + Sticky menu ngang màu `brand-navy` có dropdown 3 cấp sạch, không chồng lấp).
  2. **Trang chủ (`/`):** Full-width **Hero Slider** (8 slide: ảnh + tiêu đề + mô tả + nút `Xem chi tiết` cam CIC + dots + prev/next) → Khối **SẢN PHẨM NỔI BẬT** (*"Công nghệ cho một thế giới tốt đẹp hơn"*, lưới **3 cột × 2 hàng** gồm 6 sản phẩm, sửa triệt để lỗi WOW.js ẩn hàng 2) → Dải **KHÁCH HÀNG CỦA CHÚNG TÔI** (logo marquee chạy ngang mượt).
  3. **Trang Chi tiết Sản phẩm:** Banner ngang đầu trang → **Thanh 7 Tab dính cố định (Sticky)**: `Tổng quan | Tính năng | Tài liệu | Video | Cấu hình | Dùng thử | Báo giá`. Bên trong tab `Tính năng` giữ cơ chế thanh pill mục lục con sticky + scrollspy + **sub-tab ảnh/chú thích** từ `factories.properties`.
  4. **Footer 4 cột** trên nền `brand-footer` (`#060F20`): `Giới thiệu` (5 mục thật, bỏ link rỗng `hinh-anh.html`), `Danh mục` (6 danh mục gốc), `Liên hệ — Trụ sở Hà Nội` (`VG Building, 235 Nguyễn Trãi`), `Chi nhánh TP.HCM` (`36 Nguyễn Huy Lượng, P. Bình Thạnh`).
  5. **Drawer `HOTLINE <<` nổi bên mép phải màn hình:** Mở danh sách hỗ trợ kinh doanh 2 miền Bắc/Nam (thay Skype cũ bằng SĐT / Zalo / Email).
- **Cấm:** Tự ý biến `consoft.vn` thành layout landing page hoàn toàn xa lạ (vd bỏ Hero Slider, bỏ lưới 3×2 Sản phẩm nổi bật, gộp/bỏ 7 tab chi tiết sản phẩm, bỏ dải Khách hàng hoặc bỏ cột Chi nhánh TP.HCM ở Footer).

---

## 4. Quy Chuẩn Bảo Mật Zero-Trust & Quản Trị CMS (`/admin`)
1. **Bắt buộc Guard Xác Thực trên 100% API Quản trị:** Mọi `src/app/api/admin/**/route.ts` (trừ `/auth/login`) và `/api/upload` bắt buộc gọi `requireAdminApiAuth(request, permission)` ở dòng đầu tiên; `actorId` chỉ lấy từ phiên HMAC hợp lệ.
2. **Không migrate mật khẩu/tài khoản cũ:** Tài khoản từ bảng `users` di sản CodeIgniter không được đưa sang hệ thống mới; khởi tạo mới theo RBAC `super_admin | editor | sales`.
3. **Cấm Dialog Trình Duyệt Mặc Định:** Cấm `window.confirm()`, `window.alert()`, `window.prompt()`. Bắt buộc dùng `<AdminConfirmDialog />` và `<AdminAlertBanner />`.
4. **Chính sách Bảng CMS Cấm Cuộn Ngang (`Zero Horizontal Scroll <= 960px`):** Lược bỏ thumbnail thừa trong bảng list, xếp tầng metadata 2 dòng/ô, cột Thao tác gọn `<= 140px`, Mobile tự chuyển Stacked Cards.
5. **Phân tầng SEO 3 Cấp (`3-Tier SEO Hierarchy`):** Cấp 1 (`products`, `articles`, `pages`), Cấp 2 (`categories`), Cấp 3 (`product_tabs`, `banners`, `partners`, `supports`).

---

## 5. Cổng Nghiệm Thu (`/before-commit`)
1. Chạy `npm run ci:gate` (`security:secrets` + `typecheck` + `lint --max-warnings=0` + `vitest run`) đạt **0 lỗi, 0 cảnh báo**.
2. Khi làm giao diện (Phase 2 & Phase 4): **BẮT BUỘC dùng Chrome DevTools MCP** mở đối chiếu song song `https://consoft.vn` và `http://localhost:3030` ở cả Desktop (`1440x900`) và Mobile (`375x812`) cho từng mẫu trang chính (Trang chủ, Danh mục, Chi tiết SP 7 Tab, Tin tức, Liên hệ), cả VI và EN, đảm bảo giữ nguyên cấu trúc nhận diện và hết lỗi cũ.
3. Cập nhật `docs/04-task-board.md` và ghi phiên làm việc vào `docs/07-nhat-ky-lam-viec.md` (kèm `docs/11-nhat-ky-update-production.md` nếu chạm DB/Env/Deploy).
4. **Git Commit Message:** Tiếng Anh theo chuẩn Conventional Commits (`feat(...)`, `fix(...)`, `docs(...)`, `refactor(...)`, `test(...)`, `chore(...)`).
