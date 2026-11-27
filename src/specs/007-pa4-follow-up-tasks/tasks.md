# Tasks: PA4 Follow-up Tasks & Overdue Management

**Feature**: `007-pa4-follow-up-tasks`  
**Author**: Phan Le Thanh Nhan (M1)  

---

## Task Breakdown & Status

- [x] **T001 — Requirements & Spec Kit Setup**: Draft `spec.md`, `plan.md`, `data-model.md`, `contracts/tasks-api.md`.
- [x] **T002 — Database Migration**: Create `0010_follow_up_tasks.sql` adding `outcome`, `completed_at`, status check, and indexes.
- [x] **T003 — Domain Service Implementation**: Author `task.service.js` with validation, overdue derivation, and atomic timeline/audit logging.
- [x] **T004 — API Routes & Middleware Integration**: Mount specialized routes on `tasksRouter` in `crm.routes.js`.
- [x] **T005 — Integration Test Suite**: Write comprehensive tests in `src/backend/tests/integration/follow-up-tasks.test.js`.
- [x] **T006 — Frontend UI Implementation**: Update `pages.jsx` to render task cards, overdue badges, create modal, and reschedule modal.
- [x] **T007 — Local Verification & Demonstration**: `follow-up-tasks.test.js` passes 6/6 against an isolated `*_test` PostgreSQL (fixed: timeline type `note`, `appendAudit` signature, `FOR UPDATE OF t`, test HTTP adapter).
- [x] **T008 — Review fixes (2026-11-27)**: Scoped and audited `DELETE /api/tasks/:id` (previously cancelled any task in the organization without a scope check); required the lead owner to be an active Counselor (UC step 2); added `q` search and an overdue/lead/assignee view to the Tasks page; limited the Tasks menu/route to Manager and Counselor. `follow-up-tasks.test.js` passes 10/10.

