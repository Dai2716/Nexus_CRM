git# Tasks: BE-07 staff identity foundation

T001–009 map to accepted BE-07. T010–018 map to authorized BE-08–10; BE-11–17 remain out of scope.

## Setup and foundation
- [x] T001 Review constitution/spec/plan and establish guarded test cases in `src/backend/tests/integration/staff.test.js` (FR-001–005).

## US1 — Valid staff identity
Independent check: normalized duplicates/invalid hashes/required or cross-org teams fail; legacy data survives.
- [x] T002 [US1] Add US1 tests and default migration version expectations in `src/backend/tests/integration/migrations.test.js` and `staff.test.js` (FR-001/002).
- [x] T003 [US1] Add email/name/bcrypt checks, normalized unique index, same-org FK and required Manager/Counselor team in `src/backend/src/db/migrations/0002_staff_identity.sql` (FR-001/002).

## US2 — Session storage
Independent check: backfilled hashes/owner/expiry/revocation match; owner mismatch and raw token fail.
- [x] T004 [US2] Add preservation/session-owner cases in `src/backend/tests/integration/staff.test.js` (FR-003).
- [x] T005 [US2] Add sessions, indexes and refresh linkage/backfill/hash/time constraints in `src/backend/src/db/migrations/0002_staff_identity.sql` (FR-003).

## US3 — Safe provisioning
Independent check: concurrent bootstrap creates once, repeat preserves password, conflicts roll back.
- [x] T006 [US3] Add bootstrap opt-in/input/concurrency/rollback/CLI redaction tests in `src/backend/tests/integration/staff.test.js` (FR-004/005).
- [x] T007 [US3] Implement transactional bootstrap in `src/backend/src/db/bootstrap-service.js`, `bootstrap.js` and `package.json` (FR-004; password ≥12 chars, ≤72 UTF-8 bytes).
- [x] T008 [US3] Share seed lock, refuse extra organizations, preserve accounts in `src/backend/src/db/seed-service.js`; add inactive role fixture in `src/backend/tests/helpers/fixtures.js` (FR-005).

## Verification and handover
- [x] T009 Run `src/backend/scripts/test-docker.sh`, diff/snapshot/link checks; document exact results in `quickstart.md`, backend runbook, `.env.example`, roadmap and `BACKEND_WORKLOG.md` (FR-001–005).

Dependencies: T001 → US1 (T002/T003) → US2 (T004/T005) → US3 (T006/T007/T008) → T009.
Tests T002/T004/T006 are authored together before implementation; migration is one atomic file.
No parallel mutation: shared SQL/test/seed state needs sequential work. Documentation may be
reviewed independently after code settles. MVP is US1; this turn completes all three BE-07 stories.

## US4 — BE-08 login/identity
- [x] T010 [US4] Add real HTTP login/input/credential/rate/registration/identity cases in `src/backend/tests/integration/auth.test.js` (FR-006/007).
- [x] T011 [US4] Add `src/backend/src/db/migrations/0003_auth_lifecycle.sql` for hashed-IP rate counters and required session linkage; update migration suite version expectations (FR-006/007).
- [x] T012 [US4] Implement transactional login/issuance in `src/backend/src/modules/auth/auth.service.js`, strict routes and login guard in `auth.routes.js`/`auth.security.js` (FR-006/007).

## US5 — BE-09 session/password lifecycle
- [x] T013 [US5] Add rotation/logout/password/expiry/concurrency/rollback tests in `src/backend/tests/integration/auth.test.js` (FR-008/009).
- [x] T014 [US5] Implement ordered-lock refresh/logout/change-password transactions and routes in `src/backend/src/modules/auth/auth.service.js`/`auth.routes.js` (FR-008/009).

## US6 — BE-10 trusted middleware and cookies
- [x] T015 [US6] Add signature/revocation/inactive/current-role/CSRF cases in `src/backend/tests/integration/auth.test.js`, cookie policy unit cases in `src/backend/tests/unit/auth.test.js` (FR-010/011).
- [x] T016 [US6] Verify HS256/issuer/audience/sub/sid and current DB identity in `src/backend/src/middleware/auth.js`; implement cookie/CSRF policy in `auth.security.js` (FR-010/011).
- [x] T017 [US6] Adapt HTTP fixtures and validation unit requests for explicit headers in `src/backend/tests/helpers/http.js`, integration/http.test.js and unit/runtime.test.js (FR-006/011).

## BE-08–10 verification
- [x] T018 Run isolated Docker suite twice; update `src/backend/README.md`, feature quickstart/contracts/roadmap and `BACKEND_WORKLOG.md` (FR-006–011).

Extension dependencies: T010/T013/T015 tests → T011 → T012 → T014 → T016/T017 → T018.
No parallel mutation of shared auth modules; US4 real login is required for US5/US6 checks.
