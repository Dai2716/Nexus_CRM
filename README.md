# Edu CRM — CRM tuyển sinh cho tổ chức giáo dục

Stack: **React (Vite)** · **Node.js + Express (REST)** · **PostgreSQL 16** · JWT + refresh token (httpOnly cookie) · Multi-tenant (`org_id` trên mọi bảng).

## Chạy thử trên Windows

### Cần cài trước

- Windows 10/11 với WSL2 và một distro Linux (ví dụ Ubuntu).
- Docker Engine và Docker Compose dùng được trong distro WSL mặc định, hoặc Docker Desktop với WSL integration bật cho distro đó.
- Node.js 22 trở lên trên Windows (npm được cài cùng Node.js).
- Các cổng `4000`, `5173`, `5432` chưa bị ứng dụng khác chiếm.

### Khởi động

Chạy [`quick-launch.bat`](quick-launch.bat) ở thư mục gốc. Lần đầu, script tạo `src/backend/.env` với JWT secret dùng riêng trên máy, cài dependencies, khởi động PostgreSQL, chạy migrations và mở API/web trong hai cửa sổ terminal. Cuối quá trình, bạn có thể chọn có tạo dữ liệu demo tổng hợp hay không.

Chỉ chọn seed cho database local đang phát triển. Seed tạo tài khoản demo và lead mẫu; với database có dữ liệu, seed chỉ thêm vào database có đúng một tổ chức và giữ nguyên các bản ghi hiện có. Tài khoản demo có mật khẩu `synthetic-demo-password`. Bộ demo bao gồm hai Counselor với workload khác nhau, các stage mẫu, và một lead có task/lịch hẹn đang mở để thử bàn giao. Trước buổi ghi hình, dùng lệnh `db:seed:reset` để khôi phục fixture; xem [backend README](src/backend/README.md#demo-data-seeding).

Database cũ chưa có migration ledger cần được review rồi mới chạy `npm run db:migrate -- --baseline-existing`; không reset dữ liệu. Xem [backend README](src/backend/README.md) để biết runtime, cấu hình và hướng dẫn database cũ.

## Cấu trúc
```
backend/src
  config/env.js            biến môi trường
  db/migrations/           versioned schema snapshots/upgrades · migrate.js · seed.js
  db/schema.sql            legacy reference (không chạy trực tiếp)
  middleware/              auth (JWT + current session + authorize RBAC) · audit (ghi audit log) · error
  utils/crud.js            factory CRUD + router dùng chung · scope.js (lọc dữ liệu theo role)
  modules/auth             login, refresh (rotation), logout, me, change-password
  modules/users            users + teams (admin)
  modules/crm              courses, guardians, students, leads(+convert), pipeline, enrollments, activities, tasks
  modules/ai               sinh email nháp (Claude) -> sửa -> xác nhận
  modules/dashboard        số lead mới, tỷ lệ chuyển đổi, đăng ký theo khóa, hiệu suất TVV
  modules/audit            xem audit log (admin)
frontend/src
  api/client.js            axios + tự refresh token · auth/ (context, ProtectedRoute)
  components/              Layout (menu theo role) · DataTable dùng chung
  pages/                   Login, Dashboard, Pipeline (kanban), pages.jsx (các màn danh sách)
```

## Phân quyền (RBAC)
| Role | Phạm vi dữ liệu | Quyền chính |
|---|---|---|
| `admin` (Quản trị hệ thống) | Toàn tổ chức | Quản lý user/team/khóa học/stage, xem Audit Log |
| `manager` (Trưởng nhóm tư vấn) | Dữ liệu của team mình | Giao lead, xem báo cáo team, quản lý khóa học |
| `counselor` (Tư vấn viên) | Chỉ dữ liệu của mình | Lead, học viên, task, email AI |

## API chính (`/api`)
`POST /auth/register|login|refresh|logout` · `GET /auth/me`
`/users` `/teams` `/courses` `/guardians` `/students` (+`/:id/guardians`) `/leads` (+`/:id/convert`, `/:id/assign`)
`/pipeline-stages` `/enrollments` (+`/board/all`, `/:id/stage`) `/activities` `/tasks`
`POST /ai/email-drafts/generate` → `PATCH /ai/email-drafts/:id` → `POST /ai/email-drafts/:id/approve`
`GET /dashboard/summary?from&to` · `GET /audit-logs` (admin)
CRUD chuẩn: `GET /` (list, `?q&page&limit&<field>=`), `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`.

## Việc còn lại (TODO trong code)
- Form tạo/sửa trên frontend (hiện chỉ có danh sách + vài nút hành động), phân trang, kanban kéo thả
- Gửi email thật sau khi xác nhận (SMTP) + ghi activity
- Validate zod cho các CRUD chung, test, rate limit đăng nhập
