# Module Doc – Tin Tức & Bài Viết Giới Thiệu

- **File thành phần:**
  - `src/components/ui/pagination-bar.tsx` (Phân trang **số tròn** chuẩn nhận diện `consoft.vn`: `1` `2` `3` `4` `5` `6` + `Đầu` / `Trước` / `Sau` / `Cuối` kèm icon `ChevronsLeft`, `ChevronLeft`, `ChevronRight`, `ChevronsRight`)
  - `src/components/pages/news-list-view.tsx` (`/tin-tuc`, `/en/news` — Banner ngang + lưới 3 cột bài viết, CTA `Đọc tiếp` kèm `ArrowRight` + `<PaginationBar />` số tròn)
  - `src/components/pages/news-detail-view.tsx` (`/tin-tuc/[slug]`, `/en/news/[slug]` — bài đọc `max-w-[780px]`, nút quay lại `ArrowLeft` thay ký tự `←`, ngày đăng kèm `Calendar`, HTML sanitize, 3 bài liên quan)
  - `src/components/pages/intro-view.tsx` (`/gioi-thieu/[slug]`, `/en/about/[slug]` — 5 mục Giới thiệu từ Footer)
- **Lưu ý:** Giữ đúng cấu trúc lưới 3 cột + sapo ~200 ký tự của `consoft.vn`. Toàn bộ HTML đi qua `<SafeHtml />` (loại bỏ `<script>`, inline `on*`, `javascript:`).
- **Hiệu ứng (2026-12-21):** Card bài viết & bài liên quan hover nhấc nhẹ `-translate-y-1`, mũi tên `Đọc tiếp` / quay lại trượt nhẹ theo hướng đọc (`docs/features/11-he-thong-hieu-ung-va-chuyen-dong-ui.md`).
