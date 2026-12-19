# Tasks: Lead Management

**Input**: [Design documents](./): [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/lead-api.md](contracts/lead-api.md), [quickstart.md](quickstart.md).

**Scope**: BE-21–24 only after BE-11–14 and BE-18–20 are complete. Keep the BE sequence intact: BE-21 → BE-22 → BE-23 → BE-24. The feature's persistent global-search UI is a frontend handoff; the backend list/search contract must be complete first.

**Tests**: No test tasks are included because tests/TDD were not explicitly requested. Use the story acceptance criteria and the future validation guide in `quickstart.md`; do not treat planning as test evidence.

## Format

Every task uses `- [ ] T### [P?] [US#?] Description with exact file path(s)`. `[P]` means the task can be worked in parallel without changing the same files or depending on an incomplete task.

## Phase 1: Setup and Dependency Gate

**Purpose**: Confirm upstream authorization and dependencies before lead work starts.

- [x] T001 Verify completion evidence for BE-11–14 and BE-18–20 in `src/specs/ROADMAP.md` and `BACKEND_WORKLOG.md`; if any dependency is incomplete, stop before T003 and leave the downstream BE task pending. Result: incomplete; BE-11–14 are not implemented and BE-18–20 are planned, so T003 is gated.

## Phase 2: Foundational Data and Migration Gate

**Purpose**: Make a safe, reviewed path for the existing lead records before any story changes their schema or stage behavior.

- [x] T002 Review the existing `leads.status` values and record an approved DEC-04 migration mapping or an explicit no-conversion compatibility decision in `docs/backend/REQUIREMENTS.md` and `src/specs/005-lead-management/research.md`; do not infer mappings from labels or change persisted values without approval. Result: no-conversion compatibility recorded; legacy values remain authoritative until a separate mapping is approved.
- [ ] T003 After T001 and T002 pass, add the versioned lead schema migration in `src/backend/src/db/migrations/0004_lead_management.sql` for team ownership, normalized learner contact lookup, soft-archive metadata, current stages, and immutable stage history; preserve all legacy rows and links, apply only the reviewed status mapping, and follow `src/specs/005-lead-management/data-model.md`.

**Checkpoint**: Do not begin user-story implementation until the dependency and stage-migration gates are satisfied.

## Phase 3: User Story 1 - Create and maintain leads (Priority: P1) 🎯 MVP

**Goal**: Counselors and Managers can create, read, update and safely archive leads within their role scope.

**Independent Test**: With a synthetic Counselor and Manager, create a valid unique lead, retrieve and edit an allowed field, then archive as Manager; verify Counselor self-ownership, scoped access, retained history, and exclusion from default active results.

### Implementation

- [ ] T004 [US1] Implement lead creation and detail-read domain operations in `src/backend/src/modules/crm/leads.service.js`; require a trimmed nonblank `full_name`, at least one usable learner phone or email, an allowed source (Walk-in, Referral, Facebook, Website, Phone Call, or Other), trusted `org_id`, and Counselor self-assignment or same-team Manager assignment.
- [ ] T005 [US1] Add allowlisted `POST /leads` and scoped `GET /leads/:id` handlers in `src/backend/src/modules/crm/leads.routes.js` and mount them in `src/backend/src/app.js`; return only serialized public fields and the contract's 201/200 responses.
- [ ] T006 [US1] Implement allowlisted lead edits and Manager-only soft archive in `src/backend/src/modules/crm/leads.service.js` and `src/backend/src/modules/crm/leads.routes.js`; keep stage, team, owner, actor, audit fields and conversion links out of generic edits, and retain archived rows/history without a physical delete.
- [ ] T007 [US1] Build the lead list/detail/create/edit screens and route wiring in `src/frontend/src/pages/Leads.jsx`, `src/frontend/src/pages/LeadDetail.jsx`, `src/frontend/src/pages/LeadForm.jsx`, and `src/frontend/src/App.jsx`; expose archive controls only for Manager and display field errors without discarding user input.

## Phase 4: User Story 2 - Find and review scoped leads (Priority: P1)

**Goal**: Staff can filter their authorized leads and quickly locate a matching record.

**Independent Test**: Seed synthetic leads across two teams and owners; combine stage, source and date filters, narrow by counselor as Manager, then search by name/phone/email as both roles. Verify result rows and totals obey the same scope.

### Implementation

- [ ] T008 [US2] Add the scoped lead-list query in `src/backend/src/modules/crm/leads.service.js` and `src/backend/src/modules/crm/leads.routes.js` with allowlisted `q`, `stage`, `owner_id`, `team_id`, `source`, `from`, and `to`; combine filters with AND, use Asia/Ho_Chi_Minh inclusive date bounds, and apply the exact same authorization predicate to rows and totals.
- [ ] T009 [P] [US2] Implement paginated list results and stage/source/date/counselor filters in `src/frontend/src/pages/Leads.jsx`; show counselor filters only to Manager and ensure filter changes never broaden the server-authorized result scope.
- [ ] T010 [US2] Implement Manager lead assignment/reassignment in `src/backend/src/modules/crm/leads.service.js` and `src/backend/src/modules/crm/leads.routes.js`; validate active same-team Counselor targets, keep lead team independent of owner, and preserve the handover history required by DEC-08.
- [ ] T011 [P] [US2] Add the persistent quick lead search entry point to `src/frontend/src/components/Layout.jsx` and its scoped result presentation in `src/frontend/src/components/LeadQuickSearch.jsx`; query only the scoped lead-search contract and show no inaccessible match details.

## Phase 5: User Story 3 - Move a lead through the pipeline (Priority: P1)

**Goal**: Authorized staff can make valid stage transitions and review immutable history.

**Independent Test**: Advance a synthetic lead through allowed stages; verify Lost reason enforcement, Manager-only reopen, Enrolled terminal behavior, stale transition rejection, same-stage retry, and one history event per successful transition.

### Implementation

- [ ] T012 [US3] Implement stage transition validation and transactional updates in `src/backend/src/modules/crm/leads.service.js`; require `expected_stage`, enforce DEC-04 transitions and reasons, reject stale/terminal changes, and commit lead stage, one immutable history event, and success audit together using the BE-14 transaction collaborator.
- [ ] T013 [US3] Add `POST /leads/:id/stage` and paginated `GET /leads/:id/stage-history` in `src/backend/src/modules/crm/leads.routes.js`; validate role/scope on the parent lead and return history ordered by immutable event time and id.
- [ ] T014 [P] [US3] Add the lead stage action and history display in `src/frontend/src/pages/LeadDetail.jsx` and `src/frontend/src/components/LeadStageHistory.jsx`; send the expected current stage, require a Lost/reopen reason, and refresh state after a conflict.

## Phase 6: User Story 4 - Detect possible duplicate contacts (Priority: P2)

**Goal**: Catch likely duplicate learner contacts during create or contact edits and require explicit confirmation to proceed.

**Independent Test**: Create a synthetic lead, then try matching normalized phone and case-insensitive email on create/edit; confirm the first attempt writes nothing, cancellation leaves data unchanged, explicit confirmation rechecks and proceeds, and shared guardian matches remain warnings.

### Implementation

- [ ] T015 [US4] Implement Vietnamese phone and email normalization plus scoped learner/guardian candidate lookup in `src/backend/src/modules/crm/lead-duplicates.service.js`; exclude the lead being edited, treat shared guardian contact as warning-only, and never serialize inaccessible lead identity/contact details.
- [ ] T016 [US4] Integrate duplicate-warning and explicit confirmation handling into create and contact-changing update operations in `src/backend/src/modules/crm/leads.service.js`; return confirmation-required conflict without writing, require the allowlisted confirmation on retry, revalidate the input and scope, then commit without merging or overwriting another record.
- [ ] T017 [P] [US4] Add the duplicate warning, explicit confirm, and cancel states to `src/frontend/src/pages/LeadForm.jsx`; preserve entered values on cancel/error and show only the safe duplicate details returned by the API.

## Phase 7: Polish and Handoff

**Purpose**: Keep planned contracts, frontend handoff and implementation evidence aligned.

- [ ] T018 [P] Update the implementation contract and validation guide in `src/specs/005-lead-management/contracts/lead-api.md` and `src/specs/005-lead-management/quickstart.md` to match shipped behavior; mark planned versus implemented operations accurately.
- [ ] T019 Record exact BE task IDs, migration review, verification commands, and PASS/FAIL/NOT RUN evidence in `BACKEND_WORKLOG.md`; record browser/global-search frontend handoff status in `src/specs/ROADMAP.md` without claiming unrun checks.

## Dependencies and Execution Order

### External Gates

1. T001 confirms BE-11–14 and BE-18–20 are complete; this feature does not implement those tasks.
2. T002 records the approved legacy stage strategy. T003 is blocked until this decision is recorded and must not guess existing data mappings.
3. T003 provides the shared schema foundation for the story phases.

### User Story / BE Dependencies

- **US1 (P1)** starts after T003; covers BE-21 creation/schema and the BE-22 read/edit/archive surfaces.
- **US2 (P1)** follows US1 for complete list/detail UI and manager ownership; list/search is BE-22, assignment is BE-23.
- **US3 (P1)** follows US2; transition/history is BE-24 and depends on the completed assignment path (BE-23).
- **US4 (P2)** follows the create/update handlers in US1; duplicate detection integrates with those handlers and does not auto-merge.
- **Polish** follows all desired stories. The full BE implementation order remains BE-21 → BE-22 → BE-23 → BE-24; complete one BE task per implementation turn and stop at each BE boundary.

### Parallel Opportunities

- US2: T009 list UI and T011 shell quick search use separate frontend files and may proceed in parallel with T008 once the contract is fixed.
- US3: T014 history UI is separate from T012–T013 API files and can proceed against the documented contract.
- US4: T017 confirmation UI is separate from T015–T016 backend files and can proceed against the documented conflict response.
- Do not parallelize migration work with story implementation, or work across BE dependency gates.

## Implementation Strategy

### MVP First

1. Complete T001–T003 gates and schema foundation.
2. Complete US1 only for scoped creation, detail, edit and archive (BE-21/22 surfaces).
3. Stop at the BE task boundary and validate the US1 acceptance criteria using isolated synthetic data when implementation is authorized.

### Incremental Delivery

1. Add scoped list/filter and assignment (US2; BE-22/23), including the global search handoff.
2. Add stage transitions and history (US3; BE-24).
3. Add duplicate confirmation (US4; integrated with BE-21/22 create/update).
4. Update handoff/evidence and preserve a separate record for browser and performance validation.

## PA5 F03 target-model alignment (documentation complete; implementation owned by Feature 006)

- [x] T020 [US1] Align the target Lead entity in `src/specs/005-lead-management/data-model.md` so every new Lead has a server-derived active `team_id`, including when `owner_id` is null; record evidence-only backfill and the no-default rule.
- [x] T021 [US2] Synchronize PA5 team scope, unresolved legacy mapping gate, and F02 disband cross-references across `src/specs/005-lead-management/spec.md`, `plan.md`, `research.md`, `contracts/lead-api.md`, `quickstart.md`, and `checklists/requirements.md`; leave implementation ownership with Feature 006 and do not assign a BE task ID.

These T020–T021 items record completed target-model documentation only. Feature 006 owns the
implementation tasks for the Lead team field and authorization. No BE task ID is assigned here.
