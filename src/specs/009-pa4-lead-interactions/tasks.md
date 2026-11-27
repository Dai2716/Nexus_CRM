# Tasks: PA4 Lead Interaction Logging and Timeline

**Input**: Design documents from `src/specs/009-pa4-lead-interactions/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`, `test-cases.md`

**Tests**: Required by PA4's Spec Kit implementation and generated test-case deliverable. Write or update tests before implementation changes, and demonstrate the expected failure when the environment allows it.

## Format

`- [ ] Tnnn [P?] [USn] Exact task description with paths`

## Phase 1: Setup and Traceability

**Purpose**: Prepare reviewable artifacts and baseline evidence; no app behavior changes.

- [x] T001 [P] Review the approved source and verify trace links in `src/specs/009-pa4-lead-interactions/spec.md` against `docs/management/PAs/PA3/D_Use_Case_Specifications/F06/UC-001_Log_Lead_Interaction.md` and PA4 SCRUM-66.
- [x] T002 [P] Verify test IDs TC-001–TC-022 in `src/specs/009-pa4-lead-interactions/test-cases.md` map to the spec's user stories and acceptance criteria.

## Phase 2: User Story 1 — Review a Lead's interaction timeline (P1)

**Goal**: Authorized staff can review the correct, ordered interaction history for an accessible Lead.

**Independent Test**: Read the authorized Lead timeline and verify empty and populated views, newest-first ordering, details, timezone, role scope, and tenant boundary.

### Tests first

- [x] T003 [US1] Extend `src/backend/tests/integration/lead-interactions.test.js` to assert newest-first ordering, stable ordering for equal timestamps if supported, empty history, and read denial for unrelated role/scope/organization.
- [x] T004 [US1] Record PASS or NOT RUN status for UI checks covering empty/loading/error/populated timeline states, localized labels, HCM timestamp, and unchanged stage/assignment history in `src/specs/009-pa4-lead-interactions/verification.md`.

### Implementation

- [x] T005 [US1] Reconcile scoped timeline read, deterministic ordering, type/author/summary response mapping, and non-disclosure behavior in `src/backend/src/modules/crm/lead-interaction.service.js` and `src/backend/src/modules/crm/crm.routes.js` only where TC-001–TC-005 or TC-020–TC-022 expose a gap.
- [x] T006 [US1] Reconcile the Lead detail timeline's empty, loading, error/retry, localized labels, and Asia/Ho_Chi_Minh timestamp behavior in `src/frontend/src/pages/pages.jsx` and `src/frontend/src/i18n.jsx` only where acceptance checks expose a gap.

## Phase 3: User Story 2 — Record an interaction (P1)

**Goal**: Authorized staff can add one valid Call, Meeting, or Note and see it appear immediately with trusted authorship.

**Independent Test**: Create a valid interaction as an in-scope user and verify type, trimmed summary, session author, timestamp, and immediate timeline update; reject invalid, forged, archived, or out-of-scope attempts.

### Tests first

- [x] T007 [US2] Extend `src/backend/tests/integration/lead-interactions.test.js` for all supported types, 2,000-character acceptance, 2,001-character rejection, trim behavior, strict unknown-field rejection, session authorship, archived Lead, invalid identifier, and authorization edge cases.
- [x] T008 [US2] Record browser walkthrough PASS or NOT RUN status for default Call selection, type options, 1–2,000 trimmed summary validation, successful immediate prepend, cancel behavior, and retained form text after API error in `src/specs/009-pa4-lead-interactions/verification.md`.

### Implementation

- [x] T009 [US2] Reconcile request validation, session-derived author, current Lead write scope, archived status, server timestamp, and atomic creation response in `src/backend/src/modules/crm/lead-interaction.service.js` and `src/backend/src/modules/crm/crm.routes.js` only where TC-006–TC-015 expose a gap.
- [x] T010 [US2] Reconcile interaction form validation, disabled states, cancellation, immediate prepend, and preservation of text on failure in `src/frontend/src/pages/pages.jsx` and `src/frontend/src/i18n.jsx` only where TC-006–TC-016 expose a gap.

## Phase 4: User Story 3 — Recover safely from a failed save (P1)

**Goal**: Activity and audit records remain atomic and interaction history cannot be modified or deleted through shared routes.

**Independent Test**: Force an audit failure and verify rollback plus retryable UI state; attempt generic create/edit/delete and verify no bypass.

### Tests first

- [x] T011 [US3] Extend `src/backend/tests/integration/lead-interactions.test.js` to verify activity rollback on audit failure and generic activity create/PATCH/DELETE safeguards for a Lead interaction.
- [x] T012 [US3] Record UI recovery and append-only PASS or NOT RUN status for audit failure, preserved summary, retry, cancellation, and unchanged histories in `src/specs/009-pa4-lead-interactions/verification.md`.

### Implementation

- [x] T013 [US3] Reconcile transaction scope so the activity insert and `interaction.create` audit event commit or roll back together in `src/backend/src/modules/crm/lead-interaction.service.js`.
- [x] T014 [US3] Reconcile generic activity route guards to prevent Lead interaction creation, editing, or deletion outside the specialized append-only flow in `src/backend/src/modules/crm/crm.routes.js`.
- [x] T015 [US3] Reconcile UI error and retry state without clearing the entered summary in `src/frontend/src/pages/pages.jsx` and `src/frontend/src/i18n.jsx`.

## Phase 5: Polish and Verification

- [x] T016 Run `git diff --check` and `node --check` for changed backend/test JavaScript files; record exact outcomes in `src/specs/009-pa4-lead-interactions/verification.md`.
- [x] T017 Run `npm --prefix src/backend run test:unit`; record exact result in `src/specs/009-pa4-lead-interactions/verification.md`.
- [x] T018 Run `TEST_DATABASE_URL=... npm --prefix src/backend run test:integration` only against an isolated synthetic test database; otherwise record `NOT RUN` and why in `src/specs/009-pa4-lead-interactions/verification.md`.
- [x] T019 Run `npm --prefix src/frontend run build` if frontend dependencies are available; otherwise record `NOT RUN` and why in `src/specs/009-pa4-lead-interactions/verification.md`.
- [x] T020 Compare implementation and evidence against TC-001–TC-022 and `src/specs/009-pa4-lead-interactions/spec.md`; record unresolved cases and exact status in `src/specs/009-pa4-lead-interactions/verification.md`.

## Dependencies and Execution Order

- T001–T002 can run in parallel; both are artifact review.
- US1 (T003–T006) and US2 (T007–T010) share the same integration test and UI files, so execute their tests and implementation sequentially in story order.
- US3 (T011–T015) depends on the endpoint and persistence behavior from US2 and runs after it.
- Verification T016–T020 runs after all applicable implementation tasks.
- Within every story, tests are updated before any implementation change. If an existing behavior already passes, document that evidence and do not rewrite code gratuitously.

## MVP Strategy

The MVP is US1 plus US2: staff can inspect a scoped timeline and record a valid interaction. US3 is a required P1 retention and integrity safeguard and must be completed before this feature is considered done.

## Notes

- `[P]` is used only for independent artifact review tasks.
- A task is complete only when its evidence is recorded; existing implementation by itself does not prove a generated case passed.
- No database migration, new dependency, or product-wide role change is planned.
