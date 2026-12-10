# PA5 Discovery — F04: Lead Pipeline & Placement/Trial Results

Tài liệu tổng hợp kết quả khảo sát mã nguồn hiện tại phục vụ triển khai **F04 (UC-001 Stage Transitions, UC-002 Placement/Trial Results, UC-003 Pipeline History)**.

---

## 1. Phân tách Route: Enrollment Pipeline cũ vs. Lead Stage chuẩn F04

Trong `src/backend/src/modules/crm/crm.routes.js`:

- **Lead Stage chuẩn F04 (đang hoạt động):**
  - `PATCH /api/leads/:id/stage` (`authorize('counselor', 'manager')`) → gọi `changeLeadStage(req.user, req.params.id, req.body, ...)` trong `lead-stage.service.js`.
  - `GET /api/leads/:id` → gọi `getLeadDetail(req.user, req.params.id)` trong `lead-detail.service.js`, trả về `stage_history` và `authorized_actions.stage_transitions`.
  - `POST /api/leads/:id/appointments` (`authorize('counselor', 'manager')`) → gọi `scheduleLeadAppointment(...)` trong `appointment.service.js`.
- **Enrollment Pipeline cũ (không phải Lead Pipeline F04):**
  - `GET /api/pipeline-stages` (`stagesRouter`) → CRUD bảng `pipeline_stages`.
  - `GET /api/enrollments/board/all` (`enrollmentsRouter`) → truy vấn `pipeline_stages` + `enrollments`.
  - `PATCH /api/enrollments/:id/stage` (`enrollmentsRouter`) → cập nhật `enrollments.stage_id` và `enrollments.status`.
  - *Lưu ý:* `src/frontend/src/pages/Pipeline.jsx` (route `/pipeline`, menu *Admissions pipeline*) hiện vẫn đang gọi `/enrollments/board/all` và `/enrollments/:id/stage`.

---

## 2. Cơ chế Scope, Role & Policy hiện tại

Từ `src/backend/src/modules/crm/lead-policy.js` và `lead-detail.service.js`:

- **Scope đọc (`leadReadScopeClause`):**
  - Chỉ cho phép `manager` và `counselor` (các role khác → `403 Lead Management is not permitted`).
  - `counselor`: chỉ xem được lead có `owner_id = actor.id` (hoặc `former_owner` trong `lead_assignment_history` với chế độ **read-only**, không thấy `appointments`).
  - `manager`: xem được lead thuộc team scope (`scopeClause`) hoặc lead chưa gán (`owner_id IS NULL`), nhưng chỉ được `edit` / `update_stage` khi `lead.owner_id !== null`.
- **Stage Transition (`assertStageTransition` & `allowedStageTargets`):**
  - `LEAD_STAGES = ['new', 'contacted', 'consulting', 'trial', 'enrolled', 'lost']`.
  - Ma trận `TRANSITIONS`:
    - `new` → `['contacted', 'lost']`
    - `contacted` → `['consulting', 'lost']`
    - `consulting` → `['trial', 'enrolled', 'lost']`
    - `trial` → `['enrolled', 'lost']`
    - `lost` → `['new']` (chỉ `manager` được phép mở lại)
    - `enrolled` → `[]` (terminal)
  - Chuyển sang `lost` hoặc từ `lost` → `new` bắt buộc có `reason`.
  - `changeLeadStage` chặn `archived_at IS NOT NULL` (`409 ARCHIVED_LEAD`), kiểm tra `expected_version` (`409 STALE_LEAD_VERSION`), và chặn chuyển trực tiếp sang `enrolled` (`409 CLASS_REGISTRATION_REQUIRED` — bắt buộc qua F07 class registration).

---

## 3. Hiện trạng Database Schema & Migrations

Kiểm tra trực tiếp từ `src/backend/src/db/migrations/`:

- **Bảng `leads`:**
  - Cột `status` lưu stage hiện tại (`new`, `contacted`, `consulting`, `trial`, `enrolled`, `lost`), kèm `lost_reason`, `version`, `archived_at`, `converted_student_id`.
- **Bảng `lead_stage_history` (`0005_lead_stage_history.sql`):**
  - Cột: `id`, `org_id`, `lead_id`, `from_stage`, `to_stage`, `actor_id`, `occurred_at`, `reason`, `request_id`.
  - Ràng buộc: `from_stage` và `to_stage` thuộc 6 canonical stages; `from_stage <> to_stage`. Chỉ append, không update.
- **Bảng `appointments` (`0007_appointments_notification_outbox.sql`, `0011_schedule_placement_trial.sql`):**
  - Cột: `id`, `org_id`, `lead_id`, `owner_id`, `title`, `scheduled_at`, `ends_at`, `room`, `course_id`, `appointment_type` (`'placement_test' | 'trial_class'`), `status` (`'scheduled' | 'completed' | 'cancelled'`, ...).
  - Đã có liên kết `tasks.appointment_id` và `activities.appointment_id`.
- **Bảng `audit_logs`:** Ghi nhận qua `appendAudit(client, { orgId, actorId, action, entityType, entityId, ip, changes })`.
- **Chưa có:** Bảng lưu **Placement / Trial Results** (ví dụ `trial_results` hoặc `assessment_results`) và các cột `score_value`, `score_scale`, `score_max`, `recommended_level`, `instructor_comments`, `admissions_recommendation`, `version`, `updated_by`, `updated_at`.

---

## 4. Hiện trạng Frontend UI & Integration Tests

### 4.1. Frontend (`src/frontend/src/`)
- `App.jsx` & `Layout.jsx`:
  - `/leads` → `Leads`
  - `/leads/:id` → `LeadDetail` (trong `pages.jsx`)
  - `/pipeline` → `Pipeline.jsx` (hiện đang là Enrollment Kanban board cũ, chưa phải Lead Pipeline F04).
- `LeadDetail` trong `pages.jsx`:
  - Đã có form **Move to stage** gọi `PATCH /leads/:id/stage` (gửi `stage`, `expected_version`, `reason`).
  - Đã hiển thị mục **Stage history** từ `lead.stage_history`.
  - Đã tải danh sách `lead.appointments`, nhưng **chưa có UI** để ghi nhận/chỉnh sửa Placement/Trial Result trên appointment.

### 4.2. Integration Tests (`src/backend/tests/integration/`)
- Các file liên quan: `lead-management.test.js`, `appointment-scheduling.test.js`, `lead-conversion.test.js`, `lead-interactions.test.js`.
- **Helpers & Fixtures chuẩn:**
  - `assertTestDatabase()` (`../helpers/guard.js`)
  - `staffFixture()` (`../helpers/fixtures.js`)
  - `requestApp()`, `loginFixture()` (`../helpers/http.js`)
  - `runMigrations()` (`../../src/db/migration-runner.js`) và `pool` (`../../src/db/pool.js`)

---

## 5. Luồng hiện trạng (End-to-End Flow)

```text
[UI: LeadDetail (pages.jsx)]
  │  Submit form "Move to stage" (stage, expected_version, reason?)
  ▼
[API: PATCH /api/leads/:id/stage (crm.routes.js)]
  │  authorize('counselor', 'manager')
  ▼
[Service: changeLeadStage (lead-stage.service.js)]
  │  tx() -> SELECT leads ... FOR UPDATE (scopeClause)
  │  -> assertExpectedVersion() & assertStageTransition()
  │  -> UPDATE leads SET status, lost_reason, version = version + 1
  │  -> appendLeadStageHistory() -> INSERT INTO lead_stage_history
  │  -> appendAudit() -> INSERT INTO audit_logs (action: 'stage_change')
  ▼
[Response: 200 OK (saved lead)]
  ▼
[UI: loadLead() -> GET /api/leads/:id -> cập nhật stage & Stage history]
```

---

## 6. Bảng tổng hợp: Đã có / Còn thiếu / File cần sửa

| Use Case | Đã có | Còn thiếu | File cần tạo / sửa |
|---|---|---|---|
| **UC-001: Pipeline Stage Transitions** | - `PATCH /api/leads/:id/stage` + `lead-stage.service.js`<br>- `lead-policy.js` (ma trận 6 stages, optimistic concurrency, lost reason)<br>- Form đổi stage trong `LeadDetail` (`pages.jsx`) | - `Pipeline.jsx` (`/pipeline`) vẫn đang trỏ vào enrollment board cũ (`/enrollments/board/all`) thay vì Lead Pipeline F04 | - `src/frontend/src/pages/Pipeline.jsx` (chuyển sang Lead Pipeline hoặc tách rõ)<br>- `src/backend/src/modules/crm/crm.routes.js` (nếu cần endpoint board cho leads) |
| **UC-002: Record Placement / Trial Results** | - Bảng `appointments` (`placement_test`, `trial_class`, `scheduled_at`, `ends_at`)<br>- `getLeadDetail` trả về `appointments` | - Migration bảng `trial_results` (kèm `score_value`, `score_scale`, `score_max`, `recommended_level`, `instructor_comments`, `admissions_recommendation`, `version`)<br>- Service & API `POST / PATCH` result (cùng transaction đổi appointment sang `completed`, timeline, audit, check 409 duplicate/version)<br>- UI form ghi/sửa result trên `LeadDetail` | - `src/backend/src/db/migrations/0013_*.sql` (mới)<br>- `src/backend/src/modules/crm/trial-result.service.js` (mới)<br>- `src/backend/src/modules/crm/crm.routes.js`<br>- `src/backend/src/modules/crm/lead-detail.service.js` (join/trả về `trial_result` theo appointment)<br>- `src/frontend/src/pages/pages.jsx`<br>- `src/backend/tests/integration/trial-results.test.js` (mới) |
| **UC-003: View Pipeline History** | - Bảng `lead_stage_history` (`0005`)<br>- `getLeadDetail` trả về `stage_history`<br>- `LeadDetail` hiển thị danh sách Stage history | - Kiểm tra filter/hiển thị đầy đủ nếu có trang Pipeline History riêng hoặc bổ sung test hồi quy cho UC-003 | - `src/frontend/src/pages/pages.jsx` (nếu cần tinh chỉnh hiển thị)<br>- `src/backend/tests/integration/lead-management.test.js` |
