# 03. Kiến Trúc 3 Lớp: Mock Trước – Nối PostgreSQL (`consoft_web`) Sau Không Sửa UI

```
┌──────────────────────┐   gọi    ┌──────────────┐   gọi    ┌────────────────────────┐
│ Page / UI Component  │ ───────► │  service.ts  │ ───────► │ repository.ts (I/F)    │
└──────────────────────┘          └──────────────┘          └───────────┬────────────┘
                                                                        │ repo-factory.ts
                                                          ┌─────────────┴─────────────┐
                                                          ▼                           ▼
                                                   mock.repo.ts                 db.repo.ts
                                             (src/mocks/data/*.json)     (PostgreSQL consoft_web)
```

## Phân Định Trách Nhiệm
| Lớp | Trách nhiệm | Cấm |
| :--- | :--- | :--- |
| **UI (`src/app/**`, `src/components/**`)** | Render Server/Client Component nhận dữ liệu từ `service.ts` | Import `mock.repo`, `db.repo`, `mocks/data`, `@supabase/supabase-js` |
| **Service (`src/features/<entity>/service.ts`)** | Lọc `published`, sắp xếp 3 tầng, chọn locale `vi \| en`, tìm kiếm không dấu | SQL trực tiếp, đọc biến môi trường DB |
| **Interface (`repository.ts`)** | Hợp đồng bất đồng bộ (`Promise<...>`) | Logic thực thi |
| **Mock Repo (`mock.repo.ts`)** | Đọc `src/mocks/data/*.json`, parse strict bằng Zod | Thêm trường chưa khai báo trong `docs/02-data-model.md` |
| **DB Repo (`db.repo.ts`)** | Truy vấn schema `consoft_web`, map `snake_case → camelCase` qua `to<Entity>(row)` | Logic trình bày UI |

## Chuyển Đổi Từng Thực Thể (`Per-Entity Switch`)
Điều khiển duy nhất tại `src/lib/repo-factory.ts`:
```env
DATA_SOURCE=mock
DATA_SOURCE_LEADS=db
DATA_SOURCE_PRODUCTS=db
```
