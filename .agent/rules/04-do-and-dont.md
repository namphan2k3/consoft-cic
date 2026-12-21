# Rule 04 – Nên & Không Nên

## Tuyệt Đối Không Bao Giờ
| Hành vi bị cấm | Lý do |
| :--- | :--- |
| Chỉnh sửa/xóa file trong kho di sản `D:\Workspace\consoft` | Nguồn đối chiếu & ETL gốc chỉ đọc |
| Commit `.env.local`, `credentials/`, `legacy/` hoặc file bộ cài `.exe`/`.zip` lớn | Bảo mật và giữ repository gọn nhẹ |
| Dùng lại bảng màu cũ của `consoft.vn` hoặc logo cũ thiếu "SINCE 1990" | Đã chốt nhận diện mới theo `cic-web` |
| Đập bỏ hoàn toàn bố cục đặc trưng của `consoft.vn` (Hero slider, lưới 3×2 SP nổi bật, 7 tab chi tiết SP, marquee Khách hàng, Footer HN+HCM, Drawer Hotline) | Yêu cầu bắt buộc: khách phải nhận ra ngay đây là web `consoft.vn` |
| Bê nguyên code lỗi/chết từ bản PHP cũ (WOW.js ẩn row 2, menu 3 cấp đè chữ, PureChat `<script>`, map Lê Đại Hành cũ, link `hinh-anh.html` rỗng, Lioa/giỏ hàng) | Đã phân tích rõ trong `docs/06-chuc-nang-he-thong.md` |
| Import `mock.repo`, `db.repo`, `mocks/data` hoặc Supabase trong `app/` hay `components/` | Phá vỡ kiến trúc 3 lớp |
| Gõ cứng SĐT `085 999 9698`, Email `cic.dcs@cic.com.vn` hoặc hex thương hiệu trong `.tsx` | Phải đọc từ `siteConfig` / Tailwind tokens |
| Tạo bảng `*_en` riêng hoặc migrate mật khẩu cũ từ CodeIgniter | Hợp nhất `1 row = 1 entity` và xác thực Zero-Trust mới |
| Gọi `window.confirm()`, `window.alert()`, `window.prompt()` | Dùng `<AdminConfirmDialog />` và `<AdminAlertBanner />` |
| Quên ghi log vào `docs/07-nhat-ky-lam-viec.md` cuối phiên | Đứt mạch truy vết giữa các phiên làm việc |

## Luôn Luôn Thực Hiện
- Hỏi lại người dùng khi gặp nghiệp vụ mơ hồ (nhất là dữ liệu di sản lẫn lỗi/test như category `test`, `ABC`).
- Bảo đảm hỗ trợ bàn phím (`focus-visible`, `Escape` đóng menu/modal), trạng thái rỗng (`empty-state`) và responsive `375px` / `900px` / `1440px`.
- Chạy `/before-commit` (`npm run ci:gate`) và cập nhật `docs/04-task-board.md` + `docs/07-nhat-ky-lam-viec.md` trước khi báo xong.
