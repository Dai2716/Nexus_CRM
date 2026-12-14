# Implementation Plan: PA3 Lead Management

**Branch**: `feat/khanh` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

## Summary

Implement the eight PA3 Lead Management use cases (UC-LM-01–08) and F06/UC-003 appointment scheduling under FR-034/DEC-09 inside the existing Nexus CRM Express, PostgreSQL, and React application. Deliver the workflows and their persistence as the Part E functional group, then capture end-to-end evidence and a demo.

Implementation and focused acceptance tasks T048–T052 are complete for the original PA3/F06 scope. The design decisions for that scope are recorded. The PA5 F03 `leads.team_id` alignment below is a new target contract with its plan recorded; NULL-team quarantine across all CRM access paths is the implementation/release gate. The 2026-12-13 decision makes T055 historical backfill optional, not a prerequisite for team-scope activation. The backend integration suite passed 43/43; the separate unit shutdown failure and outstanding browser UI checks are recorded in `verification.md`. T047 remains deferred until submission preparation by user direction.

## Current project constraints

- Backend routes are mounted from `src/backend/src/modules/crm/crm.routes.js`; lead CRUD currently uses generic `makeCrud` and accepts fields including `status` and `owner_id`.
- `src/backend/src/db/schema.sql` and immutable migrations under `src/backend/src/db/migrations/` define the current lead schema. Leads store one `interested_course_id` and legacy statuses: `new`, `contacted`, `trial_scheduled`, `qualified`, `converted`, `lost`.
- `src/backend/src/db/pool.js` exposes `query` and `tx`; conversion already creates a student and updates the lead in a transaction.
- `src/backend/src/utils/scope.js` provides organization/role row scoping. Derive actor, org, role, and team from the authenticated session, never request data.
- `src/backend/src/middleware/audit.js` currently writes after the response finishes, separately from business mutations. That mechanism alone cannot provide atomic audit/history.
- Tasks exist in `tasks` and are assigned through `assignee_id`. Migration 0007 already provides organization-scoped appointments plus the notification outbox; its appointment shape supports UC-LM-08 handover but lacks type, end time, room, course context, and task/timeline linkage needed by F06/UC-003.
- `activities` provides timeline events, and `appendAudit(client, ...)` writes audit events transactionally. The F06 schedule flow can reuse these existing entities in the same `tx` as appointment and reminder-task writes.
- The frontend uses React Router and a shared Axios client. `src/frontend/src/App.jsx` declares the `/leads` route; extend the existing app and component conventions.
- PA3 deliverables live under `docs/management/PAs/PA3/`; the implementation report and Spec Kit artifact index are still templates.

## User-approved decisions carried into implementation

- Canonical lead stages: New, Contacted, Consulting, Trial, Enrolled, Lost. Legacy mapping: `new`→New, `contacted`→Contacted, `qualified`→Consulting, `trial_scheduled`→Trial, `converted`→Enrolled, `lost`→Lost. Preserve conversion student links; class registration writes the Enrolled stage/history atomically with seat allocation; Enrolled is terminal. Review actual legacy row counts and exceptional values before migration.
- Transition policy follows UC-LM-05: New→Contacted/Lost; Contacted→Consulting/Lost; Consulting→Trial/Enrolled/Lost; Trial→Enrolled/Lost; Lost→New for Managers only. Require reasons entering Lost and reopening Lost.
- Required audit events share the business transaction. Audit persistence failure rolls back the mutation and required history.
- Duplicate continuation uses a single-use, five-minute token bound to actor, organization, operation, and normalized contacts. Normalize phone to Vietnamese E.164 and email to lowercase/trimmed form; include archived leads and shared-guardian contacts in checks while excluding the edited lead itself.
- Counselors create Leads assigned to themselves. Managers may leave `owner_id` null or choose an active Counselor on their team, but the Lead always receives the Manager's active team.
- Only Managers may assign or reassign within Lead `team_id` scope, including ownerless Leads; assignment targets remain limited to active Counselors in the acting Manager's team. The earlier PA3 organization-wide ownerless-Lead exception is superseded by PA5. Counselors cannot assign/reassign. Admin has no access to Lead Management.
- UC-LM-08 includes bulk assignment up to 50, workload display, handover history/note, open-task and appointment transfer, and in-app notifications.
- Workload counts active leads in New, Contacted, Consulting, and Trial. Retry post-commit notification intents through an outbox. Enrolled/Lost reassignment requires a note of at least 10 characters.
- F06/UC-003 decisions: Counselor may select self or an active same-team Counselor and defaults to self; Manager must explicitly select an active same-team Counselor for every appointment. The reminder task is assigned to the selected Counselor and is due at the appointment start. Conflict checks cover overlapping scheduled intervals for that staff member or the linked Student; an unconverted lead is the student identity until conversion. Timestamps are stored as instants and entered/rendered in `Asia/Ho_Chi_Minh`.
- Part D prototype evidence is provided as PNG files. Capture runtime evidence separately for Part E.
- Multiple courses of interest are supported. Archived leads are excluded from active lists/search but remain duplicate candidates. Enrolled leads cannot be archived. Restore and specialized history views are out of scope.

## Resolved design decisions and implementation status

1. **Stage migration data review**: option 1A selects backfilling existing `leads.status` into canonical lowercase stage slugs, without a parallel stage column. Review live status counts and exceptional rows before migration; apply the approved rule that a successful class registration sets Enrolled and writes stage history in the registration transaction; preserve the legacy mapping for existing `converted` rows.
2. **Transition policy**: approved and recorded above; implement the specified matrix and reason rules.
3. **Atomic history/audit**: approved and recorded above; use transaction-aware writes for create, edit, stage, archive, assignment, and related-work transfer.
4. **Duplicate continuation**: approved and recorded above.
5. **Assignment dependencies**: workload and retry policy approved. Appointment ownership and notification outbox already exist; F06 requires only additive appointment metadata and reminder/timeline references. Retain completed-interaction history.
6. **PA3 traceability/evidence**: the 006-to-Vision FR crosswalk is mapped in the Vision and Part C documents. Part D prototype evidence is PNG; UC-LM-08 has an English translation. Team-owned submission evidence is deferred to T047.

## Implementation sequence and status

### Phase 0 — Requirements and interfaces (complete)

- Complete the approved design details in `attention.md`, `data-model.md`, and `contracts/lead-api.md`; review legacy row counts before the lead-stage migration. F06 appointment fields, links, staff policy, reminder deadline, conflict participants, and routes are specified in those artifacts.
- Map every acceptance scenario and FR in `spec.md` to UC-LM-01–08 and F06/UC-003; retain stable IDs and reconcile the PA3 Vision FR identifiers.
- Confirm repository migration conventions and current entity schemas, especially appointment and notification dependencies.

**Exit condition (met)**: approved stage mapping/transition rules, duplicate continuation, audit transaction semantics, workload definition, and dependency additions are recorded in the artifacts. F06 decisions are recorded in the clarification session. Legacy data counts remain a migration-specific review item; they do not block the implemented F06 appointment flow.

### Phase 1 — Persistence and domain services (complete)

- Add forward-only migrations under `src/backend/src/db/migrations/` to backfill `leads.status` to the approved canonical stage slugs, add archive actor/time, multi-course lead relation, stage history, and assignment/handover events. Add migration `0011_schedule_placement_trial.sql` to extend the existing appointment shape and link reminder/timeline rows.
- Preserve `org_id` consistency with constraints/indexes. Make history append-only at the application boundary; avoid destructive rewrites of lead, student, activity, or completed task history.
- Add lead workflow validation/services in `src/backend/src/modules/crm/` (or a focused submodule there) for stage transitions, duplicate checks, archive eligibility, assignment policy, workload calculation, and conversion integration.
- Use `tx` for lead plus course/history/audit writes that must commit together across create, edit, stage, archive, and assignment mutations. Design post-commit notification delivery so a notification failure does not silently roll back a completed ownership change.

**Traceability**: shared persistence for UC-LM-01/04/05/06/08; supports FR-002/009–016.

### Phase 2 — Lead API and authorization (complete)

- Replace generic lead mutations where necessary while keeping the existing `/api/leads` mount and shared auth/session middleware. Generic profile edits must not change owner, stage, archive state, creator, or history.
- Implement create/edit with validation, normalized contacts, multiple course IDs, optional owner-at-create policy, privacy-safe duplicate confirmation, and retry-safe failures. Duplicate checks include archived leads and shared guardian contacts.
- Implement scoped active list/detail/quick search with conjunctive filters, pagination/count consistency, and masked contact values in list responses.
- Implement explicit stage, archive, single assignment, and bulk assignment routes. Recheck current actor/team/assignee state at commit time; enforce all-or-nothing bulk behavior, maximum 50, and stale-version conflicts.
- Transfer open task/appointment assignments and persist handover/activity/audit data in the approved transaction. Trigger in-app notification delivery after commit.
- Return consistent validation, authorization, not-found, conflict, and operational errors without leaking out-of-scope lead details.

**Traceability**:

| Use case | API work |
|---|---|
| UC-LM-01 Create Lead | Create validation, owner, courses, duplicate confirmation |
| UC-LM-02 View Lead List | Scoped pagination, filters, masked contacts |
| UC-LM-03 View Lead Detail | Scope-first detail and authorized actions |
| UC-LM-04 Edit Lead | Allowlisted profile/context updates and duplicate check |
| UC-LM-05 Update Pipeline Stage | Transition service and immutable history |
| UC-LM-06 Archive Lead | Manager-only soft archive and active exclusion |
| UC-LM-07 Quick Search Lead | Bounded accessible active matches |
| UC-LM-08 Assign/Reassign Leads | Role/team policy, workload, single/bulk atomic handover, transfer, notification |
| F06/UC-003 Schedule Placement Test / Trial Class | Scoped appointment/task/timeline/audit transaction, overlap conflict contract, upcoming calendar |

### Phase 3 — React user journeys (complete)

- Extend the existing `/leads` page and shared `src/frontend/src/api/client.js`; keep UI affordances consistent with current layout and auth context.
- For F06/UC-003, add the Lead Details schedule dialog with appointment type/date/times/room/staff selection, prepopulated Lead/course context, and conflict feedback that preserves input. Managers explicitly select an active same-team Counselor; Counselors default to self and may choose an active teammate.
- Add a Counselor/Manager appointments calendar view using the scoped upcoming-appointments route. Display appointment instants in `Asia/Ho_Chi_Minh`.
- Deliver create/edit form, list filters/search/paging, detail view, stage transition/reason dialog, archive confirmation, and assignment dialog with workload and bulk selection.
- Include loading, empty, no-match, validation, duplicate-confirmation, unauthorized, stale-conflict, and operational-error states. Preserve user input after correctable failures.
- Hide actions the current role cannot use, while treating backend authorization as authoritative.
- Show transfer/notification success only after the API reports committed assignment; clearly present partial notification-delivery state if the chosen design allows it.

### Phase 4 — Acceptance evidence and PA3 handoff (T052 complete; T047 deferred)

- Verify UC-LM-01–08 and F06/UC-003 end to end against their basic/alternate flows, including role boundaries, organization isolation, duplicate privacy, concurrency, retention, and persistence. F06 checks cover invalid interval, staff/Student conflict, team scope, reminder task, timeline/audit atomicity and rollback. Use agreed performance conditions for the ≤2s create/list and ≤1s bulk-50 targets; do not claim targets without measured evidence.
- Capture genuine application and persistence evidence for the selected functional group and record what was actually verified. Do not substitute prototype PNGs for runtime screenshots.
- Keep the selected group, UC IDs, source location, stack, and verified outcomes documented in this plan and [verification record](verification.md); maintain the canonical feature artifacts under `src/specs/006-pa3-lead-management/`.
- Complete the narrated demo link and source-packaging checklist only from verified team work. Keep AI usage and weekly/Jira evidence truthful; do not fabricate screenshots, logs, or test results.

## Target project areas

```text
src/backend/src/db/migrations/                 # additive schema/data migrations
src/backend/src/modules/crm/crm.routes.js      # existing CRM route mount/lead endpoints
src/backend/src/modules/crm/                   # focused lead workflow/service modules as needed
src/backend/src/utils/scope.js                 # reuse and extend only if policy needs it
src/backend/src/middleware/audit.js            # align audit with transaction design
src/backend/tests/                             # existing backend test runner, if authorized
src/frontend/src/App.jsx                       # existing /leads route
src/frontend/src/pages/                        # lead list/detail/forms
src/frontend/src/components/                   # filters, dialogs, history, assignment controls
src/specs/006-pa3-lead-management/             # requirements, contracts, plan, task tracking
docs/management/PAs/PA3/E_Implementation/      # Part E report, artifact paths, evidence
```

## F06/UC-003 appointment scheduling extension

Reuse `appointments` from migration 0007, the existing `tasks` reminder model, `activities` as the Lead timeline, and transaction-aware `appendAudit`. Add a forward-only migration for appointment type/end/room/course context and appointment references on tasks/activities. The appointment service validates active lead scope and stage, validates the assigned Counselor, serializes conflict checks for the staff member and linked student, and commits appointment, call-before task, timeline activity and audit in one transaction. The existing assignment flow continues to transfer scheduled appointments by `owner_id`.

The endpoints are `POST /api/leads/:id/appointments` and `GET /api/appointments`; Lead detail returns appointments after scope validation and exposes scheduling only to the current owner Counselor or an in-scope Manager. Counselors may choose self or an active same-team Counselor and default to self; Managers explicitly choose an active same-team Counselor. The reminder task is assigned to that Counselor with `due_at` equal to the appointment start, as the latest completion deadline for the required pre-appointment call. Use `Asia/Ho_Chi_Minh` for UI entry/display and preserve the absolute timestamp in PostgreSQL. Intervals use half-open overlap semantics, so adjacent appointments are allowed and any positive-duration overlap is rejected.

## F06/UC-003 technical context and constitution gates

**Language/Version**: JavaScript ESM, Node.js 22 or newer.

**Primary Dependencies**: Express 4, `pg`, Zod 3, React, React Router, Axios.

**Storage**: PostgreSQL; additive migration `0011_schedule_placement_trial.sql` extends existing appointment/task/activity records.

**Testing**: Focused F06 runtime acceptance T052 passed in a disposable PostgreSQL environment. Broader backend unit/integration results and outstanding failures are recorded in `verification.md`.

**Target Platform**: Existing web application and API.

**Performance Goals**: No new quantitative target is specified by FR-034 or Part D.

**Constraints**: Organization and role scope from authenticated identity; Manager team restriction; `Asia/Ho_Chi_Minh`; one transaction for appointment/task/timeline/audit; half-open intervals.

**Scale/Scope**: One organization; calendar response supports at most 100 upcoming appointments per request.

**Constitution Check (design and implementation)**: PASS for approved FR-034/DEC-09/UC-003 traceability; PASS for active identity, role/team/lead scope, default deny, and parameterized validation; PASS for transactional writes and concurrency-safe conflict checks; PASS for existing JavaScript/Express/PostgreSQL/React stack and additive migration. Existing BE-03 API contract maps appointment workflow to BE-30/31 and interaction/task/timeline to BE-32–35; F06/UC-003 primarily aligns with BE-30/31 and reuses the latter infrastructure. **OPEN**: browser-driven UI cancellation and timezone-rendering checks remain; the unit shutdown test failure is recorded in `verification.md`. Focused T052 acceptance and the full integration suite passed.

**Structure decision**: Extend the current Express CRM module and React application. Keep PostgreSQL as the persistence layer and use additive migrations. Add focused CRM service/UI modules only where they make lead workflows easier to maintain; do not introduce a new service or persistence technology.

## Verification and release gates

- No feature is complete until its linked UC flow, permissions, and persistence behavior are verified and evidence is captured. Focused F06/UC-003 API acceptance evidence is recorded for T052, and the full backend integration suite passed 43/43. Browser-level dialog cancellation, timezone rendering, and bilingual language switching were not exercised; the unit shutdown failure remains separately recorded.
- Stage, archive, assignment, related-work transfer, and audit must demonstrate their approved atomicity/failure guarantees.
- Performance claims require documented dataset size, environment, and measurement method.
- Before PA3 submission, resolve remaining team-owned T047 items: confirm the final FR crosswalk, complete Part E team sign-off, provide the demo, verify package cleanliness, and attach required submission evidence.

## Complexity tracking

No constitution exception proposed. Remaining design gates are listed above and in [attention.md](attention.md); they are explicit prerequisites, not waived by this plan.

## PA5 F03 team-association and legacy quarantine (2026-12-13)

The [F03 spec](spec.md), [data model](data-model.md), and [Lead API contract](contracts/lead-api.md)
record the approved separation of Lead `team_id` from Counselor `owner_id`, Manager team scope for
all Leads even when ownerless, quarantine for unresolved NULL-team Leads, and the F02 disband handoff that
clears only `team_id`. The earlier PA3 organization-wide ownerless-Lead visibility rule is
superseded for this F03 scope. Feature 004 owns team lifecycle/orchestration. T054 tracks the
nullable `leads.team_id` schema work, while the F03 authorization/quarantine rollout remains
unimplemented; these PA5 requirements are not part of completed T001–T052.

F02 separately deactivates former team Counselors and clears their user `team_id` atomically;
Feature 012 owns the new membership request and Manager approval before reactivation. Active
Managers remain attached to a disbanded team for read-only history and snapshot access. This does
not change the F03 Lead owner/team distinction.

The PA5/DEC-08 business rules for Lead team assignment, owner assignment, and handover are resolved
and recorded in Feature 005/006: initial `team_id` comes from the authenticated creator's current
team; owner handover remains within the Manager's team, transfers approved open work/history, and
does not change `team_id`; staff membership changes do not implicitly move Leads. No general team
reassignment workflow is introduced. Seven existing Leads were inventoried read-only on
2026-12-13 and have no proven team mapping. Keep them unchanged with `team_id = NULL`; do not
delete them, modify `owner_id`, or infer team from owner, creator, or current membership. T055 is
optional per-Lead backfill only when direct historical evidence is later approved. No BE task ID
or implementation task ID is assigned by this clarification; this note does not authorize code.

### PA5 F03 implementation sequence

1. **Additive persistence and legacy quarantine**: introduce nullable `leads.team_id` with a
   same-organization relationship and lookup index. Keep the seven unresolved legacy rows and
   their `owner_id` unchanged with `team_id = NULL`. Do not infer historical team ownership from a
   Counselor's current `users.team_id`, owner, or creator. T055 backfill is optional and limited to
   individually proven, approved rows; no default team is assigned.
2. **Server-derived team association**: on Lead creation derive a required active `team_id` from
   the authenticated Manager's or Counselor's validated current team, including when a Manager
   leaves `owner_id` null. Ignore/reject client-supplied `team_id`. Managers are scoped to that
   Lead team regardless of owner state; restrict assignment targets to active Counselors in the
   acting Manager's team.
3. **Scope and handover**: apply `team_id` to Lead list/detail/search, duplicate candidates,
   counts, assignment and mutation authorization. Exclude NULL-team Leads from all Manager/Counselor
   team-scoped CRM paths, including dashboard/report aggregates and AI context; Counselor owner
   access also requires a non-NULL Lead `team_id`. Handover changes only `owner_id`, transfers
   approved open work/history, and records audit/history atomically; it does not change the Lead's
   team. Membership changes do not implicitly move Leads.
4. **F02 coordination**: expose transaction-aware Lead persistence so Feature 004 can clear
   `team_id` during disbandment while preserving `owner_id` and historical records in the same
   transaction as the final snapshot and other disband effects.
5. **Verification**: use the PA5 scenarios in [quickstart.md](quickstart.md) for creator-team
   derivation, cross-team denial, independent owner/team behavior, handover, and F02 disband
   coordination. Record evidence only when implementation is authorized and executed.

This plan records the 2026-12-13 legacy handling decision: the seven unresolved rows remain
unchanged and quarantined while `team_id = NULL`. Full team scope may activate after NULL-team
exclusion is implemented across all required paths and verified. Row-level backfill remains
optional, requires direct historical evidence and approval, and is not a scope gate. Task
decomposition is recorded in `tasks.md`; no BE ID is assigned and this plan does not authorize
implementation.

**Coordinated migration sequence**: `0014_lead_team_scope.sql` adds the nullable field and
same-organization reference without guessed data; Feature 012 owns
`0015_team_membership_request_cancellation.sql`; Feature 004 owns
`0016_f02_team_lifecycle_schema.sql`; `0017_lead_team_approved_backfill.sql` is optional and only
for individually approved proven mappings. It is not required for full F03 scope once NULL-team
quarantine is verified. This ordering avoids duplicate migration versions across feature branches;
previously applied migrations remain unchanged.
