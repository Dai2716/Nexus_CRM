# Edu CRM — CRM tuyển sinh cho tổ chức giáo dục

Stack: **React (Vite)** · **Node.js + Express (REST)** · **PostgreSQL 16** · JWT + refresh token (httpOnly cookie) · Multi-tenant (`org_id` trên mọi bảng).

## Chạy thử
```bash
docker compose up -d                      # PostgreSQL
cd src/backend && cp .env.example .env && npm ci
# Set JWT_SECRET (at least 32 random characters) and verify DATABASE_URL in .env
npm run db:migrate                       # fresh DB; versioned migrations
ALLOW_DEMO_SEED=true npm run db:seed      # synthetic dev/test data only
npm run dev                               # API :4000
cd ../frontend && npm ci && npm run dev   # Web :5173
```
Tài khoản mẫu mới (mật khẩu `synthetic-demo-password`; seed chạy lại không đổi mật khẩu đã có): `admin@demo.vn`, `manager@demo.vn`, `tvv@demo.vn`.

Backend cần Node ≥22. Hướng dẫn runtime, baseline DB cũ và test guard: [backend README](src/backend/README.md).
DB cũ chưa có ledger phải được review rồi dùng `npm run db:migrate -- --baseline-existing`; không reset dữ liệu.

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
