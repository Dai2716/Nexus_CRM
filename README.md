# Edu CRM — CRM tuyển sinh cho tổ chức giáo dục

Stack: **React (Vite)** · **Node.js + Express (REST)** · **PostgreSQL 16** · JWT + refresh token (httpOnly cookie) · Multi-tenant (`org_id` trên mọi bảng).

## Chạy thử
```bash
docker compose up -d                      # PostgreSQL
cd backend && cp .env.example .env && npm install
npm run db:migrate && npm run db:seed     # tạo bảng + dữ liệu mẫu
npm run dev                               # API :4000
cd ../frontend && npm install && npm run dev   # Web :5173
```
Tài khoản mẫu (mật khẩu `123456`): `admin@demo.vn`, `manager@demo.vn`, `tvv@demo.vn`.

## Cấu trúc
```
backend/src
  config/env.js            biến môi trường
  db/schema.sql            TOÀN BỘ schema (nguồn sự thật cho DB) · migrate.js · seed.js
  middleware/              auth (JWT + authorize RBAC) · audit (ghi audit log) · error
  utils/crud.js            factory CRUD + router dùng chung · scope.js (lọc dữ liệu theo role)
  modules/auth             đăng ký tổ chức, login, refresh (rotation), logout, me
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
