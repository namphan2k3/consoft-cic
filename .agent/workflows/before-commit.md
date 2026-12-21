---
description: Cổng kiểm tra bắt buộc trước khi commit hoặc báo cáo hoàn thành bất kỳ task nào
---
# /before-commit

1. Chạy `npm run ci:gate`:
   - `npm run security:secrets` (0 rò rỉ secret/env).
   - `npm run typecheck` (0 lỗi TypeScript `strict`).
   - `npm run lint` (`next lint --max-warnings=0`).
   - `npm test` (100% pass, bao gồm `tests/unit/governance.test.ts`).
2. Nếu task thay đổi giao diện: chạy `/visual-audit` trên Desktop (`1440x900`) và Mobile (`375x812`), kiểm tra cả VI và EN.
3. Cập nhật `docs/04-task-board.md` (và `docs/05-quyet-dinh.md` nếu có quyết định mới).
4. Ghi phiên làm việc mới lên đầu Phần 2 của `docs/07-nhat-ky-lam-viec.md`.
5. Nếu chạm DB/Auth/Env/Storage/Deploy: ghi thêm vào `docs/11-nhat-ky-update-production.md`.
6. Commit message tiếng Anh theo chuẩn Conventional Commits (`feat(...)`, `fix(...)`, `docs(...)`, `refactor(...)`, `test(...)`, `chore(...)`).
