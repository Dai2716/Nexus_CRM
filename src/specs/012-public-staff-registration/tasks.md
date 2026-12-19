# Tasks: Public Staff Registration and Team Initialization

**Input**: Design documents from `src/specs/012-public-staff-registration/`

**Scope**: F01/UC-001 public registration plus only the initial team creation and membership-request actions required for this registration flow. This does not implement all of F02–F03 or feature 011.

**Scope/owner source**: Per task-owner direction, use `/Users/duytai/Documents/ChatGPT/Nexus_CRM/PA5_Task_Distribution.md`. Owner: Le Duy Tai (F01–F03); reviewer: Tran Ngoc Truc Ly (F01–F02).

**BE task ID**: None assigned by the source distribution. No BE code is inferred or fabricated. The missing requirements index does not block this Spec Kit task list.

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/registration-api.md`, and `quickstart.md`.

**Organization**: Tasks are grouped by the feature's user stories. Dependencies are called out in task descriptions and summarized after the phases.

## Phase 1: Foundational Schema

**Purpose**: Add storage for pending Counselor requests while preserving already-applied migrations.

- [x] T001 Add migration regression cases for the pending Counselor state, one pending request per account, same-organization request/team integrity, and preservation of existing migration history in `src/backend/tests/integration/migrations.test.js`.
- [x] T002 Add additive migration `src/backend/src/db/migrations/0013_public_staff_registration.sql`: create `team_membership_requests` with terminal history and seven-day expiry fields; revise `users_staff_team_required` to allow inactive Counselor accounts with `team_id = NULL` while still requiring teams for Managers and active Counselors; preserve `users_team_same_org`; do not edit migrations `0001`–`0012`. Depends on T001.

**Checkpoint**: The database can represent an inactive, teamless Counselor and a separate pending request without modifying old migration files.

## Phase 2: User Story 1 — Register as a Manager and initialize a team (Priority: P1)

**Goal**: A Guest can register as Manager; account and initial team are created atomically, and Manager signs in manually.

**Independent Test**: Register a Manager and verify one active account and one associated same-organization team are committed; sign in as that Manager and verify the team's pending membership-request queue is visible. Use a pending request fixture for the queue check so it does not depend on the Counselor registration story. Duplicate email or injected persistence failure leaves no partial account/team.

### Tests for User Story 1

- [x] T003 [US1] Replace the legacy registration-route-returns-404 assertion with integration coverage for Manager registration, same-team queue visibility and cross-team queue nondisclosure using request fixtures, duplicate email, role/field tampering, and rollback in `src/backend/tests/integration/auth.test.js`. This explicitly resolves the old test expectation. Depends on T002 and must precede T004.

### Implementation for User Story 1

- [x] T004 [US1] Implement strict Manager registration validation and the atomic organization/team/active-user transaction in `src/backend/src/modules/auth/auth.service.js`. Resolve the organization server-side, normalize email, use the current password hashing policy, and issue no session. Depends on T002 and T003.
- [x] T005 [US1] Add `POST /api/auth/register` Manager handling and a Manager-only `GET /api/auth/team-membership-requests` queue listing in `src/backend/src/modules/auth/auth.routes.js` and `src/backend/src/modules/auth/auth.service.js`. Scope the queue to the authenticated Manager's own team; use existing Origin/CSRF, no-store, and rate-limit conventions for registration; reject `admin` and forged organization/team/activation/identity fields. Depends on T004.
- [x] T006 [US1] Add the public registration entry from `src/frontend/src/pages/Login.jsx`, Manager registration form in `src/frontend/src/pages/Register.jsx`, and public `/register` route in `src/frontend/src/App.jsx`. Also add a read-only pending-request queue view in `src/frontend/src/pages/TeamRequests.jsx` with a Manager-only route in `src/frontend/src/App.jsx` and navigation in `src/frontend/src/components/Layout.jsx`; show safe success/error states and direct successful Managers to manual sign-in. Depends on T005.

**Checkpoint**: Manager signup is functional without changing Administrator staff/team management or issuing a session at registration.

## Phase 3: User Story 2 — Request to join a team as a Counselor (Priority: P1)

**Goal**: A Guest can request a team using Team ID, remain inactive and teamless while pending, and become active/member only after an authorized Manager approves.

**Independent Test**: Submit a Counselor request; verify pending/inactive/teamless state and denied login/CRM access; exercise approve, reject, withdraw, seven-day expiry, and credential-verified reapplication using the existing account.

### Tests for User Story 2

- [x] T007 [US2] Add integration coverage for Team ID lookup/request creation, pending sign-in/CRM denial, same-team approve/reject, denial of approve/reject by a Manager outside the requested team, withdrawal, seven-day expiry, reapplication after each unsuccessful terminal state, single pending request, concurrency, and rollback in `src/backend/tests/integration/auth.test.js`. Depends on T003; write before T008 and keep shared auth-test edits sequential.

### Implementation for User Story 2

- [x] T008 [US2] Implement Counselor request lifecycle transactions in `src/backend/src/modules/auth/auth.service.js`: create inactive user with `team_id = NULL` and separate `requested_team_id`; enforce one pending request; verify existing credentials for withdrawal/reapplication; preserve prior terminal requests; atomically approve (assign team and activate) or reject; make expired requests non-approvable after seven days. Depends on T002 and T007.
- [x] T009 [US2] Add `GET /api/auth/registration/teams`, Counselor `POST /api/auth/register`, `/registration/counselor-requests/reapply`, `/registration/counselor-requests/withdraw`, and authenticated Manager decision route in `src/backend/src/modules/auth/auth.routes.js`; apply strict schemas and existing auth/security conventions. Only an active Manager in the requested team may view/action the request. Depends on T005 and T008.
- [x] T010 [US2] Implement Counselor Team ID selection, initial request submission, pending confirmation, credential-verified withdrawal, and credential-verified reapplication states in `src/frontend/src/pages/Register.jsx`; use `src/frontend/src/api/client.js` and strings in `src/frontend/src/i18n.jsx`. Never expose CRM routes or create a session for a pending account. Depends on T009.
- [x] T011 [US2] Extend the read-only Manager queue from T006 with approve/reject actions and safe pending/terminal/expired states in `src/frontend/src/pages/TeamRequests.jsx`; retain its Manager-only route and team-scoped queue. Depends on T009.

**Checkpoint**: Team membership is not attached to a Counselor account before approval; unsuccessful terminal outcomes leave it inactive/teamless, and reapplication uses the same account.

## Phase 4: User Story 3 — Protect public role selection and preserve the Admin boundary (Priority: P1)

**Goal**: Public registration cannot create an Administrator or alter trusted organization, role, activation, team, or account identity fields. Existing Admin staff/team administration remains as-is.

**Independent Test**: Submit `role=admin` and forged fields; verify rejection/no writes. Verify a Manager outside the requested team cannot inspect or decide the request. Verify an Admin retains the existing ability to manage staff and teams, with no new Admin capability added by this feature.

### Tests for User Story 3

Role escalation and forged-field cases are covered by T003; wrong-team decisions and pending access denial are covered by T007.

### Implementation and conflict reconciliation for User Story 3

- [x] T012 [P] [US3] Add a regression check in `src/backend/tests/integration/staff.test.js` that the existing Admin staff/team management actions still succeed for Admin and remain denied to Manager/Counselor, without changing or broadening those permissions.
- [x] T013 [US3] Reconcile the conflicting no-public-registration wording with the approved PA5 DEC-13/addendum: update `src/specs/004-staff-identity/spec.md`, `src/specs/004-staff-identity/plan.md`, and `src/specs/004-staff-identity/contracts/auth.md` to identify their old 404 policy as superseded for feature 012 while preserving non-conflicting feature-004 auth requirements. Keep the DEC-13 original text and its dated Counselor addendum intact. Depends on T005 and T009.

**Checkpoint**: Public role escalation and cross-team request decisions are denied; existing Admin staff/team management is not expanded or reimplemented.

## Phase 5: Final Integration

**Purpose**: Validate the assigned registration scope against the feature quickstart after implementation.

- [x] T014 Run the isolated backend unit/integration suites and frontend build from `src/specs/012-public-staff-registration/quickstart.md`; record outcomes and resolve failures in the files owned by this feature. Completed; see the T014 verification records in `quickstart.md`. Depends on T006, T011, T012, and T013.

## Dependencies & Execution Order

### Phase dependencies

- **Foundational schema (Phase 1)**: T001 → T002. T003 depends on T002 and precedes US1 implementation; these three tasks are sequential.
- **US1 (Phase 2)**: T003 → T004 → T005 → T006. T005 provides the Manager's team-scoped request queue; T006 provides the queue view needed by US1's independent test.
- **US2 (Phase 3)**: Depends on T002 and US1's shared auth/queue conventions. T007 → T008 → T009; T010 and T011 depend on the API contract in T009.
- **US3 (Phase 4)**: T012 verifies the existing Admin permission boundary without changing it; T013 depends on the public registration/request routes in T009 and reconciles feature-004 docs within this scope.
- **Final integration (Phase 5)**: Depends on the in-scope stories and documentation/test reconciliation being complete.

### User story dependencies

- **US1 (P1)**: Depends on T002 for deployment sequencing, then implements Manager registration and its team-scoped queue view. The independent test seeds a pending request fixture rather than depending on US2 Counselor signup.
- **US2 (P1)**: Depends on US1's public auth route conventions and the additive request schema; does not implement general F02 team administration. The status API test/implementation is T022/T023, and status-aware UI T020 waits for T023.
- **US3 (P1)**: Applies only public-registration role/field protections and the required feature-004/test conflict reconciliation. It does not implement F03 or feature 011 data isolation.

### Parallel opportunities

- T001, T002, and T003 are strictly sequential: migration tests precede the additive migration, which precedes auth integration tests that rely on the new schema.
- T012 can run in parallel with backend tasks that do not edit `src/backend/tests/integration/staff.test.js`. After T009, T010 and T011 can proceed in parallel because the route/navigation integration is already assigned to T006 and they edit separate page components. T021 and T022 both edit `src/backend/tests/integration/auth.test.js` and must run sequentially; T022 precedes T023, and T020 depends on T018/T023.

## Out of Scope

- F02 team CRUD, disbandment orchestration, snapshot capture/storage, workload views, and other team lifecycle functions. The sole cross-feature boundary is the request-state cancellation contract recorded below.
- F03 Lead ownership, assignment, workload, or team authorization changes.
- Feature 011 team data isolation.
- Full F02/F03 implementation, feature 011 changes, and assigning an unapproved BE task ID remain outside this feature scope.

## Approved F02 request-state handoff (not in completed tasks)

Feature 012 owns the request status `cancelled`, cancellation reason `team_disbanded`, the
inactive/teamless account invariant, and credential-verified reapplication after that outcome.
Feature 004 F02 owns triggering this transition within atomic team disbandment. The handoff is
specified in `spec.md`, `data-model.md`, and `contracts/registration-api.md`, and planned in
`plan.md`, but the current schema and completed T001–T014 do not implement it. The following
T015+ Spec Kit tasks decompose the handoff; they are not BE task IDs.

## PA5 F02 cancellation extension — User Story 2

**Goal**: Preserve every request row, transition pending requests to terminal `cancelled` with
reason `team_disbanded`, use `decided_at` and null `decided_by` for system cancellation, and allow
credential-verified reapplication to an active Team ID using the same inactive account.

**Independent Test**: With isolated synthetic data after authorized implementation, race approval,
withdrawal, expiry, and F02 team disbandment; verify one terminal outcome, retained request
history, no Counselor activation/session from cancellation, and successful new request creation
only for an active team. This is a planned criterion, not a test result.

- [ ] T015 [US2] Add migration and auth integration regression cases for system cancellation, terminal-state checks, retained history, reapplication after cancellation, and a single pending request in `src/backend/tests/integration/migrations.test.js` and `src/backend/tests/integration/auth.test.js`; do not run them in this planning task.
- [ ] T016 [US2] Add additive migration `src/backend/src/db/migrations/0015_team_membership_request_cancellation.sql` after `0014_lead_team_scope.sql`: permit status `cancelled`, add nullable `cancellation_reason`, and update CHECK constraints so cancellation requires reason `team_disbanded`, non-null `decided_at`, and `decided_by IS NULL`; preserve all existing rows and migration files, and retain the partial unique pending-request index.
- [ ] T017 [US2] Add a transaction-aware `cancelPendingRequestsForDisband(client, orgId, teamId)` operation in `src/backend/src/modules/auth/auth.service.js` that changes only pending requests for the disbanded team, records `cancelled`/`team_disbanded`/`decided_at`, leaves `decided_by = NULL`, and never starts or commits a nested transaction.
- [ ] T018 [US2] Permit a credential-verified reapplication from either an eligible unsuccessful terminal request (including `cancelled`) or a former active Counselor whose membership was ended by F02 and is proven by retained membership/disband history; preserve all prior history and insert a new pending row only after validating the submitted active Team ID and confirming no pending request exists. Keep the existing account inactive/teamless until an active Manager of the requested team approves.
- [ ] T019 [US2] Align approval/disband locking in `src/backend/src/modules/auth/auth.service.js`: resolve the requested team and acquire its shared lock before locking the Counselor/request rows, so Feature 004 can take the team lock before cancellation without a team/request lock cycle; maintain one terminal winner with withdrawal/expiry races.
- [ ] T020 [US2] Update the Counselor registration/status UI in `src/frontend/src/pages/Register.jsx` with a credential-based latest-status check using T023; present disband cancellation as terminal with an available reapplication path, and explain that only an active Manager of the selected team can approve and Team ID grants no access. Add translated strings in `src/frontend/src/i18n.jsx`; issue no session and preserve old request history. Depends on T022/T023; do not add a public cancellation endpoint.
- [ ] T021 [US2] Add integration coverage in `src/backend/tests/integration/auth.test.js` for F02 cancellation using the shared transaction client, canceled request history, null decision actor, account inactive/teamless state, reapplication by both a cancelled requester and a former active Counselor proven by F02 history, rejection of a disbanded team, no CRM access before approval, activation only after same-team Manager approval, and approval/disband race; these tests remain unrun.
- [ ] T022 [US2] Add isolated auth integration regression cases in `src/backend/tests/integration/auth.test.js` for `POST /api/auth/registration/counselor-requests/status`: latest-request-only responses, effective `expired` status for an elapsed pending row without writes, status-only allowlist and `team_disbanded` reason, no session/cookie or writes, identical generic `401` behavior for wrong credentials/nonexistent/non-Counselor accounts, Origin/CSRF enforcement, and public rate limiting. Depends on T016; do not run tests.
- [ ] T023 [US2] Implement `POST /api/auth/registration/counselor-requests/status` in `src/backend/src/modules/auth/auth.routes.js` and `src/backend/src/modules/auth/auth.service.js` using the existing credential verification, dummy-hash, Origin/CSRF, no-store, and bounded public IP rate-limit conventions. Return only the authenticated Counselor's latest status and include `cancellationReason` only for `cancelled`; create no session/cookie, expose no history or personal data, and perform no write. Depends on T016 and T022.

### Dependencies and sequencing

1. Feature 006 T054 owns migration `0014_lead_team_scope.sql`; T016 uses the next coordinated migration `0015_team_membership_request_cancellation.sql`. Feature 004's lifecycle/snapshot migration is planned as `0016_f02_team_lifecycle_schema.sql`.
2. T015 precedes T016. T017–T019 depend on T016; T021 depends on T016–T019; T022 depends on T016/T021 and tests the status API; T023 implements it after T022; T020 UI depends on T018/T023. No BE task ID is assigned.
3. Feature 004 atomic disbandment depends on T016–T019 and Feature 006 T054/T059. All work uses additive schema and shared transactions; no BE task ID is assigned.

### Parallel opportunities

- T017–T019 share `auth.service.js` and request locking; keep them sequential and resolve their
  transaction contract before Feature 004 integrates cancellation.
- T021 and T022 both edit `auth.test.js`; keep them sequential. T022 precedes T023, and T020 must
  wait for the status endpoint before implementing status-aware UI. T020 also owns its translation
  keys so cancellation, approval, and Team ID access messages are not hardcoded.
