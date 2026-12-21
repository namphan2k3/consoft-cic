# Rule 01 – Về Dự Án `consoft-web` (CIC)

- **Pháp nhân:** CÔNG TY CỔ PHẦN CÔNG NGHỆ VÀ TƯ VẤN CIC (`consoft.vn` / `cic.com.vn`).
- **Slogan:** *"Nhịp bước cùng công nghệ."* / *"Keeping pace with technology."*
- **Danh mục giải pháp phần mềm cốt lõi:**
  - **CSI** (SAP2000, ETABS, SAFE, CSiBridge, CSiCol, CSiPlant...)
  - **PLAXIS / Bentley** (PLAXIS 2D/3D, SACS, MOSES, GeoStudio, OpenRail, OpenBridge, OpenRoads, iTwin...)
  - **ADAPT / RAPT**, **AUTODESK**, **CAD-CAM**, **BIM Tools**, **Solutions** (IDEA StatiCa, Cubicost, Prokon...) và **Dịch vụ – Đào tạo**.
- **Nhận diện thương hiệu mới:**
  - Tông màu lấy theo `D:\Workspace\CIC\old_page\cic-web\src\shared\tokens\colors.ts` (`#EA580C` Orange, `#0B1B36` Deep Navy) — **không sử dụng lại màu cũ của `consoft.vn`**.
  - Logo chính thức: **CIC Since 1990** (`public/assets/cic-logo-since-1990.png`).
- **Ngôn ngữ:** Song ngữ đầy đủ **Tiếng Việt (`/`)** và **Tiếng Anh (`/en`)** từ dữ liệu thật `vn_*` / `en_*` của di sản. Giao diện CMS cố định 100% Tiếng Việt. Code, biến, hàm và Git commit viết bằng tiếng Anh.

## Stack Công Nghệ Đã Chốt
| Mảng | Công nghệ |
| :--- | :--- |
| Frontend & SSR | Next.js 14.2 (App Router) + React 18 + TypeScript (`strict`) |
| Styling & Tokens | Tailwind CSS + Local Font `Noto Sans` (`rounded-none`, CIC Orange/Navy) |
| Schema & Validation | Zod (`camelCase` nguồn sự thật duy nhất) |
| Database & Storage | PostgreSQL / Supabase cô lập schema `consoft_web` + Bucket `consoft-media` |
| Quản trị CMS | Custom CMS `/admin` (Zero-Trust Auth + RBAC + Inline Page Builder) |
| Kiểm thử & CI Gate | Vitest (Unit + Governance Gate) + `secret-scan` + Chrome DevTools MCP |
