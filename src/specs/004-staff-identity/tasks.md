# Tasks: BE-07 staff identity foundation

T001–009 map to accepted BE-07. T010–018 map to authorized BE-08–10. The separately approved
PA5 F02 extension is decomposed below as generic Spec Kit tasks; no BE task ID has been assigned.
See [plan.md](plan.md#pa5-f02-planning-boundary-clarified-2026-12-12) for its implementation gate.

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

## PA5 F02 extension status

Existing T001–T018 track only the completed staff identity/auth work above. The following generic
Spec Kit task IDs decompose the PA5 F02 plan; they are not BE task IDs and implementation remains
pending.

## PA5 F02 team administration and disbandment

### User Story 7 — Administer organization teams

**Independent Test**: Admin can create/view/edit only same-organization teams; Team ID is system
generated and immutable; Manager/Counselor mutations are denied; Manager reads stay in authorized
scope. Team names are case-insensitively unique across active and disbanded records.

- [x] T019 [US7] Preflight legacy team-name collisions, then add migration `src/backend/src/db/migrations/0016_f02_team_lifecycle_schema.sql` after migrations 0014/0015 for optional description, case-insensitive organization-wide team-name uniqueness, and one-per-team `team_disbandment_snapshots` storage; do not relax `users_staff_team_required`, which already permits inactive teamless Counselors. Migration 0016 includes a serialized collision preflight and normalized unique index; migration through 0018 was reported successful, and the isolated harness suite passed.
- [x] T020 [US7] Replace generic team CRUD with explicit organization-scoped Admin create/list/detail/edit operations in `src/backend/src/modules/users/teams.service.js` and `src/backend/src/modules/users/users.routes.js`; generate Team ID server-side, reject Team ID mutation, and deny Manager/Counselor mutations while preserving scoped Manager reads. Service/routes are implemented; integration cases for system-generated immutable IDs, duplicate names, and Manager read-only scope passed in the 2026-12-25 174/174 harness runs. The later `/users` adjustment restricts Manager results to their current team; the user manually confirmed other-team users no longer appear after refresh. The full harness was rerun after this adjustment (Unit 22/22, Integration 174/174 twice), but it has no dedicated assertion for the `/users` filter.
- [x] T021 [US7] Update team management in `src/frontend/src/pages/pages.jsx` to display stable Team ID, permitted description, validation/access errors, and read-only disbanded state; do not expose Team ID edit or disbanded-team reactivation. Implementation is present. Manual checks on 2026-12-25 confirmed Admin can create a team, assign staff, and edit/save its description; the Manager screenshot confirmed stable ID, description, disbanded read-only state, snapshot, and caveat. No frontend test runner is configured.

### User Story 8 — Preserve team history and final workload

**Independent Test**: For a synthetic team with known metrics, disband atomically; reconcile one pre-processing snapshot and every expected related row/state. Injected failures and approval/disband races leave no partial state and one request terminal outcome.

- [x] T022 [US8] Implement transaction-aware final snapshot aggregation/storage in `src/backend/src/modules/users/team-disbandment.service.js`: record exactly one row per team immediately before effects; include each Counselor's stable user ID and metrics; count team Active Leads only where active `leads.team_id` matches the team (including ownerless Leads), and per-Counselor Leads only where both `team_id` matches and `owner_id` is that Counselor; store Open Tasks/Overdue Tasks and timestamp; also store organization-level `unscopedActiveLeads` (active, non-archived Leads where `team_id IS NULL`) and `teamMetricsExcludeUnscopedLeads: true`. Never allocate unscoped Leads to a team or Counselor. Implementation and isolated integration coverage passed in both 2026-12-14 harness integration runs (155/155 each); see `quickstart.md`.
- [x] T023 [US8] Implement Admin-only team disband orchestration in `src/backend/src/modules/users/team-disbandment.service.js` using one transaction/client for team state, Counselor/Manager membership handling, Feature 006's Lead-team clearing collaborator, task closure, future appointment cancellation, Feature 012's pending-request cancellation collaborator, and audit; set affected Counselors inactive with `team_id = NULL` while preserving their accounts and membership history; align lock order with request approval and roll back all effects on failure. The successful service path passed in both 2026-12-14 harness integration runs (157/157 each); rollback and approval/disband race passed in both 159/159 runs. The Admin DELETE route is now wired and guarded by `TEAM_DISBANDMENT_ENABLED` (default false). Local manual verification used the flag only in the ignored backend `.env`; `.env.example` remains false.
- [x] T024 [US8] Implement authorized Manager read-only access to retained disbanded team history and its final snapshot in `src/backend/src/modules/users/teams.service.js`, `src/backend/src/modules/users/users.routes.js`, and `src/frontend/src/pages/pages.jsx`; deny edits/reactivation and cross-team history reads; display `unscopedActiveLeads` and a clear warning that team metrics exclude NULL-team Leads. Backend/API scope passed both 2026-12-14 integration runs (156/156 each). Manual UI verification by a Manager on 2026-12-25 confirmed the disbanded team status, capture time, team totals, Counselor roster/metrics, `unscopedActiveLeads`, and the warning that team metrics exclude NULL-team Leads; no mutation controls were available. See the manual verification record in `quickstart.md`.
- [x] T025 [US8] Add isolated integration coverage in `src/backend/tests/integration/team-management.test.js` for Admin/Manager/Counselor and organization scope, immutable ID, duplicate names, snapshot metrics, all disband effects, failure rollback, and cancellation/approval concurrency; do not run tests in this Spec Kit task. T025 success, rollback after a forced audit insert failure, and approval/disband race coverage passed in both 2026-12-14 post-fix integration runs (159/159 each). The initial run was 158/159 with an assertion failure in the race test; it is retained in `quickstart.md` as a failed run. T025 is complete. The route is guarded by `TEAM_DISBANDMENT_ENABLED`; the default and checked-in example remain false. The local flag was enabled for manual verification after T060 and the T024 UI/caveat gate passed, then reset to false.
- [x] T026 [US7, US8] Keep PA5 verification scenarios and evidence-status guidance current in `src/specs/004-staff-identity/quickstart.md`; record only outcomes actually observed after implementation is authorized. Updated with the 2026-12-25 harness results and Manager manual UI verification; local feature-flag scope is documented.

### Cross-feature dependencies

1. Merged migration order: Feature 006 T054 `0014_lead_team_scope.sql` → Feature 012 T016 `0015_team_membership_request_cancellation.sql` → T019 `0016_f02_team_lifecycle_schema.sql`. Feature 006 T055 `0017_lead_team_approved_backfill.sql` is optional and only for separately approved proven rows.
2. T022/T023 require Feature 006 T054/T059 and Feature 012 T016–T019, all using the same checked-out transaction client. T055 backfill is optional and is not a prerequisite. Disbandment cannot be enabled until Feature 006 has implemented NULL-team quarantine across team CRM paths and the corresponding isolation cases in T060 pass; T022's unscoped aggregate/caveat must also be persisted and shown by T024; and T025's disband transaction, rollback, and race tests pass.
3. T023 deactivates affected Counselors and clears `team_id` atomically, preserving account and membership/disband history for Feature 012 reapplication. The existing active-Counselor team constraint remains unchanged. No BE task ID is assigned; the plan does not authorize implementation.

### Parallel opportunities

- After T019 fixes the schema/API contract, T020 (backend Admin operations) and T021 (team UI)
  may proceed in parallel against `contracts/team-management.md`; reconcile integration at T020/T021
  completion.
- T022 must precede T023 because the disband transaction invokes the snapshot operation. T024
  depends on the persisted snapshot/read contract. T025 follows the implemented flows.
- T026 is documentation-only and can be prepared alongside implementation, but observed outcomes
  must be added only after the corresponding behavior is actually verified.
