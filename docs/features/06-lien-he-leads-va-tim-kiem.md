# Module Doc – Liên Hệ (HN + TP.HCM), Form Leads & Tìm Kiếm Toàn Site

- **File thành phần:**
  - `src/components/ui/lead-form.tsx` (Form dùng chung cho `contact`, `trial`, `pricing`, gửi `POST /api/leads`, honeypot `website` chống spam, thông báo inline — cấm `window.alert`, nút submit kèm icon `Download` / `Send` / `Loader2` khi gửi thay chữ `"..."`)
  - `src/components/sections/contact-offices-section.tsx` (2 cột **Trụ sở Hà Nội** & **Chi nhánh TP.HCM** kèm icon `Building2`, `MapPin`, `Phone`, `Printer`, `Mail` và 2 bản đồ Google Maps)
  - `src/components/pages/contact-view.tsx` (`/lien-he`, `/en/contact`)
  - `src/components/pages/search-view.tsx` (`/tim-kiem`, `/en/search` — tìm cả Sản phẩm & Tin tức tiếng Việt bỏ dấu, VN/EN)
- **Lỗi cũ đã sửa:**
  - Bản đồ Hà Nội cũ ghim sai địa chỉ `37 Phố Lê Đại Hành` → đã sửa đúng về **`VG Building, 235 Nguyễn Trãi, Khương Đình, Hà Nội`**.
  - Thay `Search()` nối chuỗi SQL (lỗ hổng SQL injection) bằng tìm kiếm an toàn bỏ dấu tiếng Việt.
  - Gỡ Facebook/Twitter/Google+ share script đời 2016 trên trang Liên hệ cũ.
