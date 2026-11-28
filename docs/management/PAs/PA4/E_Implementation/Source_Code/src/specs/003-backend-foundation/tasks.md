# Tasks: Backend foundation

All paths repository-relative; work only BE-04–06 authorized in this turn.

## Setup
- [x] T001 Record spec/plan in src/specs/003-backend-foundation/ and obtain local test runtime without altering shared services.

## US1 — BE-04
- [x] T002 [US1] Implement validated env/config and safe log/error/request middleware in src/backend/src/config/, middleware/ and utils/ (FR-001).
- [x] T003 [US1] Implement app health/readiness and server/pool lifecycle in src/backend/src/app.js, server.js and db/pool.js (FR-002).
- [x] T004 [US1] Verify runtime boundaries and record BE-04 evidence in BACKEND_WORKLOG.md (FR-001/002).

## US2 — BE-05 (depends on BE-04)
- [x] T005 [US2] Implement immutable migrations/ledger/legacy adoption in src/backend/src/db/ (FR-003/004).
- [x] T006 [US2] Guard/idempotently seed dev/test; verify rollback/replay/legacy/concurrency in src/backend/tests/integration/ and document src/backend/README.md (FR-003/004).
- [x] T007 [US2] Record BE-05 evidence in BACKEND_WORKLOG.md.

## US3 — BE-06 (depends on BE-05)
- [x] T008 [US3] Implement test DB guard/fixtures/request/auth helpers in src/backend/tests/helpers/ (FR-005).
- [x] T009 [US3] Add unit/integration runner scripts/tests in src/backend/package.json and tests/; execute twice with cleanup (FR-006).
- [x] T010 [US3] Record BE-06 evidence and final handoff in BACKEND_WORKLOG.md.

Dependencies: T001 -> US1 -> US2 -> US3; shared file edits sequential.
MVP: US1; incrementally finish each BE task before the next. Read-only reviews can run independently;
no delegated agent work is required. Do not start BE-07 or push.
