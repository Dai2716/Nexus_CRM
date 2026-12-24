# Tasks: PA3 Lead Management

**Source**: [plan.md](plan.md), [spec.md](spec.md), [data-model.md](data-model.md), and [contracts/lead-api.md](contracts/lead-api.md).

**Status**: T001–T046 and F06/UC-003 implementation/acceptance tasks T048–T052 complete; T042–T045 and T052 outcomes are recorded in [verification.md](verification.md). The backend integration suite passed 43/43. One unit shutdown test failure and browser UI checks remain documented. T047 is deferred until submission preparation by user direction.

## How to use this list

- Each task is intended to be completed and reviewed as one step. Tasks that touch separate layers are split into separate items.
- `UC-LM-01` through `UC-LM-08` identify the approved use cases. `Shared` marks enabling work that supports multiple journeys.
- Tasks T001–T007 and T010 are implementation prerequisites; do not start dependent schema/API work until they are agreed and recorded. T008–T009 are traceability and packaging gates and do not block runtime implementation unless they change a use-case ID or flow.
- Verification and PA3 evidence tasks follow implementation; planning them is not a claim that work or tests have been performed.

## Phase 1: Resolve requirements and PA3 traceability

- [x] T001 [Shared] Review status vocabulary, schema-defined exceptional values, and class-registration-to-Enrolled transaction boundary offline; record evidence and decision in `attention.md` and `data-model.md`. Complete as specification validation; it makes no claim about live row counts.
- [x] T002 [UC-LM-05, UC-LM-06, UC-LM-08] Approve the stage transition matrix, Lost/reopen reasons, terminal-stage behavior, and archive eligibility in `attention.md`.
- [x] T003 [Shared] Specify audit coverage for every committed lead mutation (create, edit, stage, archive, assignment), atomic history/audit events, transaction boundaries, and audit persistence failure behavior in `data-model.md` and `contracts/lead-api.md`.
- [x] T004 [UC-LM-01, UC-LM-04] Specify contact normalization and privacy-safe duplicate confirmation/retry behavior, including archived leads and shared-guardian matches, in `contracts/lead-api.md`.
- [x] T005 [UC-LM-08] Confirm appointment storage and notification capability; define workload counts, task/appointment transfer, and post-commit notification retry behavior in `attention.md` and `data-model.md`.
- [x] T006 [UC-LM-08] Specify single/bulk assignment payloads, max-50 atomicity, version/conflict behavior, and handover note rules in `contracts/lead-api.md`.
- [x] T007 [UC-LM-02, UC-LM-03, UC-LM-07] Finalize list/search scope, filter semantics, pagination/count behavior, and contact masking in `contracts/lead-api.md`.
- [x] T008 [UC-LM-01–08] Map each acceptance scenario and feature requirement to its Part D use case and draft the Vision FR crosswalk in `spec.md`, the PA3 Vision document, and Part C artifacts.
- [x] T009 [UC-LM-01–08] Use PNG prototype files as Part D evidence; verified all 33 local Part D markdown prototype/source links, added the English UC-LM-08 translation, and linked all UC-LM-08 screens in the viewer.
- [x] T010 [Shared] Review migration conventions and existing appointment/notification/task schemas; record the final implementation prerequisites in `attention.md`.

## Phase 2: Persistence and domain foundation

- [x] T011 [UC-LM-01, UC-LM-04, UC-LM-05, UC-LM-06, UC-LM-08] Add a forward-only migration to backfill existing `leads.status` values to canonical stage slugs and add archive fields plus organization-safe lead-course relations in `src/backend/src/db/migrations/`.
- [x] T012 [UC-LM-05] Add append-only lead stage history storage and indexes using the approved event shape in `src/backend/src/db/migrations/`.
- [x] T013 [UC-LM-08] Add append-only assignment/handover event storage and indexes in `src/backend/src/db/migrations/`.
- [x] T014 [UC-LM-08] Add only the appointment/notification persistence or service dependencies confirmed missing by T005, in the approved backend locations.
- [x] T015 [UC-LM-01, UC-LM-04] Implement contact normalization and duplicate candidate lookup, including archived and shared-guardian matches, in focused CRM service modules.
- [x] T016 [UC-LM-01, UC-LM-04, UC-LM-05, UC-LM-06, UC-LM-08] Implement transaction-aware audit coverage for lead create/conversion/assignment and reusable stage/assignment history writers; align `src/backend/src/middleware/audit.js` with the approved transaction contract. Lead patch uses the allowlisted transactional edit service, delete is disabled in favor of archive, and future stage/archive handlers can use the shared transactional writers.
- [x] T017 [UC-LM-01, UC-LM-04, UC-LM-05, UC-LM-06, UC-LM-08] Implement reusable stage, archive, assignment, and concurrency policy checks in focused CRM service modules.

## Phase 3: Lead create and edit (UC-LM-01, UC-LM-04)

- [x] T018 [UC-LM-01] Implement create validation, optional owner policy for Managers, multi-course persistence, initial stage history, audit, and transactional save in CRM services.
- [x] T019 [UC-LM-01] Add the create API handler and safe duplicate-confirmation response in `src/backend/src/modules/crm/` while keeping trusted actor/org data server-derived.
- [x] T020 [UC-LM-04] Implement allowlisted profile/context edits, contact-change duplicate checks, and audit; prevent generic edits from changing owner, stage, archive, creator, or history.
- [x] T021 [UC-LM-04] Add the edit API handler and documented validation/conflict/error responses in `src/backend/src/modules/crm/`.
- [x] T022 [UC-LM-01, UC-LM-04] Add the lead create/edit form and preserve entered values through validation and duplicate-confirmation outcomes in `src/frontend/src/pages/`.

## Phase 4: Scoped list, detail, and quick search (UC-LM-02, UC-LM-03, UC-LM-07)

- [x] T023 [UC-LM-02] Implement active lead list query with organization/role scope, conjunctive filters, pagination, consistent totals, and masked contact fields in CRM services.
- [x] T024 [UC-LM-02] Add the list API handler and validate supported query parameters in CRM routes.
- [x] T025 [UC-LM-03] Implement scope-first lead detail retrieval and authorized action metadata in CRM services and routes.
- [x] T026 [UC-LM-07] Implement bounded quick search over supported fields for accessible active leads in CRM services and routes.
- [x] T027 [UC-LM-02, UC-LM-03, UC-LM-07] Build lead list, detail, filter, paging, search, loading, empty, no-match, and error states in `src/frontend/src/pages/` and shared components.
- [x] T028 [UC-LM-02, UC-LM-03, UC-LM-07] Wire the lead journeys into the existing React Router `/leads` route in `src/frontend/src/App.jsx`.

## Phase 5: Stage changes and archive (UC-LM-05, UC-LM-06)

- [x] T029 [UC-LM-05] Implement stage transition validation, expected-version conflict handling, and atomic lead/history/audit writes in CRM services.
- [x] T030 [UC-LM-05] Add the stage-change API handler with reason validation and safe conflict/error responses in CRM routes.
- [x] T031 [UC-LM-06] Implement Manager-authorized soft archive with actor/time attribution; reject Enrolled leads and retain history.
- [x] T032 [UC-LM-06] Add the archive API handler and ensure archived leads stay excluded from active list/search while remaining duplicate candidates.
- [x] T033 [UC-LM-05, UC-LM-06] Add stage-change/reason and archive-confirmation controls plus history display in the lead detail UI.

## Phase 6: Assignment and handover (UC-LM-08)

- [x] T034 [UC-LM-08] Implement eligible-assignee and role/team/org authorization checks for Manager and Counselor in CRM services; deny Admin access to Lead APIs.
- [x] T035 [UC-LM-08] Implement workload calculation using the approved definition and expose it through the assignment API.
- [x] T036 [UC-LM-08] Implement atomic single assignment with stale-version checks, handover note/history, and required audit writes.
- [x] T037 [UC-LM-08] Implement all-or-nothing bulk assignment for up to 50 leads with per-lead version checks and one bulk operation identifier.
- [x] T038 [UC-LM-08] Transfer open tasks and appointments within the assignment transaction, preserving completed interaction history.
- [x] T039 [UC-LM-08] Deliver in-app notifications after assignment commit and report delivery state according to the approved retry design.
- [x] T040 [UC-LM-08] Add assignment API handlers for single and bulk operations in CRM routes.
- [x] T041 [UC-LM-08] Build assignment dialog, workload display, bulk selection, handover note, and conflict/error/success states in the lead UI.

## Phase 7: Verification and PA3 handoff

- [x] T042 [UC-LM-01–08] Verify each implemented use case's basic/alternate flows, role boundaries, organization isolation, persistence, and error behavior; record actual outcomes and environment. API journeys and frontend compilation are verified; a backend shutdown unit test remains failing. See [verification.md](verification.md).
- [x] T043 [UC-LM-01, UC-LM-02] Measure create/list performance against SC-002 under documented dataset and environment conditions; 25-sample p95 was 28.82 ms for create and 20.53 ms for list at 1,000 active leads. See [verification.md](verification.md) and `src/backend/scripts/benchmark-leads.js`.
- [x] T044 [UC-LM-08] Measure bulk-50 assignment against SC-005 under documented load conditions; 10 sequential requests completed with 620.53 ms p95 at 1,000 background leads. See [verification.md](verification.md) and `src/backend/scripts/benchmark-bulk-assignment.js`.
- [x] T045 [UC-LM-01–08] Capture genuine runtime and persistence evidence for the Lead Management functional group; measured bulk-operation evidence is stored in `docs/management/PAs/PA3/E_Implementation/Evidence/bulk-assignment-benchmark.json`, with API acceptance outcomes in [verification.md](verification.md).
- [x] T046 [UC-LM-01–08] Update Part E implementation and Spec Kit artifact indexes with the implemented Lead Management use cases, source paths, stack, and verified evidence links in `docs/management/PAs/PA3/E_Implementation/`.
- [ ] T047 [Shared] **Deferred until submission preparation by user direction.** At that stage, complete the demo link and source-packaging checklist from verified team work; PA3-AI-42 is logged, but weekly meeting, Jira, demo, team-review, PDF, and final-archive evidence are not yet supplied. See the [Project Plan](../../../docs/management/PAs/PA3/A_Project_Plan/Project_Plan.md), [AI Usage Report](../../../docs/management/PAs/PA3/F_Reports/AI_Usage_Report.md), and [Jira evidence index](../../../docs/management/PAs/PA3/Submission_Evidence/Jira_Evidence_Index.md).

## F06/UC-003: Placement test and trial class scheduling

- [x] T048 [F06/UC-003] Extend the existing appointment/task/activity persistence additively for appointment type, interval, room, course context, reminder linkage and timeline linkage.
- [x] T049 [F06/UC-003] Implement scoped appointment scheduling; allow Counselors to assign themselves or an active same-team Counselor, require Managers to explicitly select an active same-team Counselor, and enforce these checks server-side. Add same-student/staff overlap locking, valid interval enforcement, reminder-task creation, timeline activity and transactional audit.
- [x] T050 [F06/UC-003] Expose the schedule and scoped upcoming-calendar APIs; include appointment history/action authorization in Lead detail.
- [x] T051 [F06/UC-003] Add the Lead scheduling dialog, conflict feedback, appointment timeline, and Counselor/Manager calendar list.
- [x] T052 [F06/UC-003] Verify Counselor self/same-team and Manager explicit proctor authorization, conflict, invalid interval, lead scope, reminder, timeline and audit rollback flows with isolated synthetic data; record actual outcomes in [verification.md](verification.md).

## Dependency order

1. T001–T007 and T010 were completed before dependent schema/API implementation and resolved the runtime design gates named in `plan.md`. Complete T008–T009 before PA3 packaging, and revisit runtime design only if they change a use-case ID or flow.
2. Complete persistence/domain tasks T011–T017 before dependent API and UI tasks.
3. Complete create/edit before integrating duplicate confirmation into its UI (T018–T022); complete scoped list/detail/search APIs before their UI journeys (T023–T028).
4. Complete stage/archive foundation before their API and UI tasks (T029–T033).
5. Complete assignment policy and transaction behavior before assignment UI and notification delivery (T034–T041).
6. Complete verification and evidence tasks only after their supported journeys are implemented. Record unrun checks as not run; do not claim measured targets without measurements.

## PA5 F03 team-association extension

The approved target contract separates Lead `team_id` from `owner_id` and coordinates with F02
team disbandment. The current database schema and completed T001–T052 do not implement this
extension. Its plan and generic Spec Kit task breakdown are recorded here; implementation remains
pending. Do not add work under the completed PA3 task IDs. These T053+ identifiers are Spec Kit
task identifiers only, not BE task IDs.

### Foundation and optional legacy backfill

- [x] T053 Produce a read-only inventory and row-level candidate mapping for existing Leads using only reliable historical evidence; record the review procedure and approval gate in `src/specs/006-pa3-lead-management/quickstart.md` without copying personal data into the repository. Do not infer from current owner/creator team. Inventory completed 2026-12-13: zero proven mappings; all seven Leads remain unresolved.
- [ ] T054 Add migration `src/backend/src/db/migrations/0014_lead_team_scope.sql` with nullable `leads.team_id`, a same-organization FK to `teams(org_id,id)`, and an authorization/workload lookup index; do not backfill from mutable current membership and do not make the field globally NOT NULL because F02 clears it on disbandment.
- [ ] T055 Optional: only if direct historical evidence is later found and each row-level mapping is approved, add/apply `src/backend/src/db/migrations/0017_lead_team_approved_backfill.sql` for those proven Leads. Preserve all unresolved rows as NULL and never assign a default team. This optional task is not required to activate F03 team scope after NULL-team isolation is implemented and tested.

### User Story 1 — Capture and maintain leads (PA5 team derivation)

- [x] T056 [US1] Derive required Lead `team_id` from the authenticated Manager's or Counselor's active team in `src/backend/src/modules/crm/lead.service.js`; keep Manager `owner_id` optional, reject/ignore client team overrides, and reject creation if the actor has no active team. Preserve unresolved legacy rows unchanged and ensure new team-scoped paths never expose `team_id IS NULL` Leads. Implementation and integration coverage passed in the isolated harness on 2026-12-13: unit 22/22; integration 139/139 on both runs. Full F03 scope remains unverified.

### User Story 2 — Find and inspect accessible leads (PA5 team scope)

- [x] T057 [US2] Scope Manager list/detail/search/filter/count/mutation queries by non-NULL Lead `team_id` in `src/backend/src/modules/crm/lead-list.service.js`, `lead-detail.service.js`, `lead-search.service.js`, and related policy helpers; ownerless Leads remain in their team scope and no organization-wide `owner_id IS NULL` exception remains. Keep Counselor scope by `owner_id` only when Lead `team_id IS NOT NULL`, and Admin denied. Exclude NULL-team Leads from duplicate candidate checks, dashboards/reports, AI context, and every cross-feature query or count derived from team-scoped CRM Leads. Lead-specific scope is implemented for core CRM, dashboard, AI context, task, appointment, `enrollLeadInClass`, activity/interaction, conversion, duplicate, Enrollment-board, registration list, and cancellation paths. `GET /api/registrations` filters linked Leads by same organization and `leadTeamReadScopeClause`; `PATCH /api/registrations/:id/cancel` locks registration/intake, checks linked Lead organization/team scope before updates, and returns the same generic 404 for out-of-scope registrations without changing registration, intake, or audit state. Manager/Counselor list coverage and Manager same-team/other-team/NULL-team cancellation coverage passed in both 2026-12-14 integration runs (148/148 each). T057 implementation and current coverage are complete; T060 remains open for the broader NULL-team quarantine coverage, and full F03 is not verified.

### User Story 4 — Assignment/handover (PA5 team/owner separation)

- [x] T058 [US4] Update single/bulk assignment in `src/backend/src/modules/crm/lead-assignment.service.js` to operate only on non-NULL Lead `team_id` within the Manager's team; change only `owner_id` to an active same-team Counselor, preserve Lead `team_id`, and ensure staff membership changes do not implicitly move Leads. Reject/withhold assignments of unresolved NULL-team Leads. Implementation and integration coverage for single assignment, atomic bulk rejection, NULL-team workload exclusion, and membership changes not moving existing Lead `team_id` passed in both 2026-12-13 harness integration runs (146/146 each).
- [x] T059 [US4] Expose a transaction-aware F02 collaborator that clears `leads.team_id` while preserving `owner_id` and Lead/history rows in `src/backend/src/modules/crm/lead-assignment.service.js` or a focused Lead service module; accept Feature 004's checked-out client and do not commit independently. The existing `clearLeadTeamForDisband(client, orgId, teamId)` collaborator and transaction-aware rollback/commit integration coverage passed in both 2026-12-14 harness integration runs (147/147 each).
- [x] T060 [US2] Add integration coverage in `src/backend/tests/integration/lead-management.test.js` for actor-derived teams, ownerless team scope, cross-team denial, and NULL-team quarantine: unresolved Leads must not appear in Manager/Counselor list, detail, search, duplicate candidates, counts, dashboard/report, AI context, assignment, or mutation results. Also cover owner-only handover and F02 disband clearing `team_id` while preserving owner/history. Partial list/detail/search, assignment, workload, and membership-change coverage passed in the 2026-12-13 harness integration runs (146/146 each). `clearLeadTeamForDisband` rollback/commit coverage passed in the 2026-12-14 harness integration runs (147/147 each). T057 registration list/cancellation scope coverage passed in both 2026-12-14 harness integration runs (148/148 each). The `T060 Manager dashboard Lead metrics exclude NULL-team Leads` integration test passed in both 2026-12-14 runs (149/149 each), confirming a same-team control is counted while a NULL-team Lead does not affect Manager Lead metrics. The `T060 Manager cannot change the stage of a NULL-team Lead or create side effects` integration test passed in both 2026-12-14 runs (150/150 each), confirming the non-disclosing denial leaves Lead, stage history, activity, and audit unchanged. The `T060 Manager cannot update a NULL-team Lead or create an audit event` integration test passed in both 2026-12-14 runs (151/151 each), confirming the non-disclosing denial leaves the Lead/version and audit state unchanged. The `T060 Manager cannot archive a NULL-team Lead or create side effects` integration test passed in both 2026-12-14 runs (152/152 each), confirming the non-disclosing denial leaves Lead, related history, activity, and audit unchanged. The `T060 owning Counselor cannot change the stage of a NULL-team Lead or create side effects` integration test passed in both 2026-12-14 runs (153/153 each), confirming the non-disclosing denial leaves Lead, stage history, activity, and audit unchanged. The `T060 owning Counselor cannot update a NULL-team Lead or create an audit event` integration test passed in both 2026-12-14 runs (154/154 each), confirming a same-team update remains allowed while NULL-team update returns a non-disclosing 404 and leaves Lead/version and audit state unchanged. The `NULL-team legacy contacts do not trigger create or edit duplicate confirmation for Counselor or Manager` test passed in both corrected 2026-12-14 runs (154/154 each); the initial Manager-case run had 1 failure out of 154 due to expecting the unnormalized phone number. The `T060 owning Counselor cannot update a NULL-team Lead or create an audit event` integration test then passed in both 2026-12-14 harness integration runs (155/155 each), confirming the non-disclosing NULL-team update leaves Lead/version and audit unchanged while preserving the separate same-team update behavior. On 2026-12-18, the `PA5 F03 handed-over Lead leaves former Counselor scope and remains visible to its new owner and Manager` test passed as integration test 123 in two 164/164 runs (Unit 22/22); it confirms the former owner loses Lead visibility while the new owner and Manager retain access. Final 2026-12-25 harness verification passed Unit 22/22 and Integration 174/174 in both runs; T060 is complete.

**Cross-team handover service verification — 2026-12-19:** Unit passed 22/22 and both overall integration runs passed 167/167. The service-level request/rejection, approval/related-work transfer, and audit-failure rollback cases passed in both runs. At the time of this run, handover routes/UI were not wired. T060/full F03 quarantine still required the other feature owners' NULL-team paths and broader verification.

**Cross-team handover HTTP verification — 2026-12-19:** Unit passed 22/22 and both overall integration runs passed 168/168. The HTTP route test passed in both runs, confirming request creation, destination Manager list scope/privacy, role/team authorization, reject/approve decisions, invalid owner rejection, and repeated-decision conflict. The API routes are now wired; the handover UI was implemented afterward. T060/full F03 NULL-team quarantine coverage remains outstanding. T060 stays open.

**T060 NULL-team handover isolation — 2026-12-19:** Unit passed 22/22 and both subsequent full integration runs passed 170/170. The new `PA5 F03 T060 a Manager cannot request cross-team handover for a NULL-team Lead` test passed in both runs, confirming a non-disclosing 404 and no Lead, related-work, request, or audit changes. The supplied transcript also contains a preceding integration excerpt at 169/169. This case does not complete T060; paths owned by the other feature owners and full F03 quarantine verification remain outstanding.

### PA5 F03 dependencies and execution gates

1. T053 inventory is complete and found zero proven mappings. The 2026-12-13 decision keeps those Leads unchanged with `team_id = NULL`; T054 is the nullable schema step. T055 is an optional per-row backfill if direct evidence is later approved. No mapping is inferred from owner, creator, or current membership.
2. Migration order is coordinated with the merged chain: `0014_lead_team_scope.sql` → Feature 012 `0015_team_membership_request_cancellation.sql` → Feature 004 `0016_f02_team_lifecycle_schema.sql`; `0017_lead_team_approved_backfill.sql` is optional and only for separately approved proven rows. No earlier migration is edited.
3. T056–T058 depend on T054, not T055, and must quarantine NULL-team Leads in all relevant paths. Full F03 team-scope activation depends on T060 proving those exclusions. T059 depends on T054 and is a prerequisite for Feature 004's atomic disband service.
4. F02 disbandment also depends on Feature 012 T016's transaction-aware cancellation operation. No BE task ID is assigned.

### Parallel opportunities

- After T054, T056 (creation) and T057 (read/scope operations) can proceed in parallel if edits to
  shared authorization helpers are kept with one owner and integrated before T060 verification;
  neither waits for optional T055 backfill.
- T058 and T059 both affect assignment/service boundaries and should be sequenced if they touch the
  same module. T059 must complete before Feature 004 T023. T060 follows the behaviors it covers.

T060 full NULL-team quarantine verification passed on 2026-12-25 in the isolated Docker harness:
Unit 22/22 and Integration 174/174 in both runs. T060 is complete. This verification does not
enable Feature 004 team disbandment; that feature retains its separate UI/history-caveat gate.
