# Feature Specification: PA3 Lead Management

**Feature Branch**: `006-pa3-lead-management`  
**Created**: 2026-11-05  
**Status**: Original PA3/F06 scope implemented; focused F06/UC-003 API acceptance and backend integration suite (43/43) passed. PA5 F03 team-scope work is partial; cross-team handover now has a persistence migration and service implementation, while API routes/UI and full-scope verification remain outstanding. Per the 2026-12-13 approved decision, unresolved legacy Leads remain `team_id = NULL` and are quarantined from all team-scoped CRM paths; T055 backfill is optional, not a full-scope release gate. The unrelated unit shutdown failure and outstanding browser UI checks are recorded in [verification.md](verification.md).

## Scope and source of truth

This feature covers the eight PA3 Lead Management use cases UC-LM-01 through UC-LM-08 and F06/UC-003 appointment scheduling under FR-034/DEC-09. Lead intake is performed through the manual Create Lead form. A Manager may leave a manually created Lead unassigned and later assign it through UC-LM-08. PA3 materials define the journeys; current `src/` establishes existing implementation only.

PA3 defines Manager and Counselor as the only actors for lead management. Admin is not authorized to access Lead Management. Existing authentication, organization boundaries, and Manager team scope remain mandatory.

### PA5 F03 team-association and legacy quarantine (clarified 2026-12-13)

F03 owns the Lead `team_id` data model and Lead authorization rules. `team_id` is independent
from Counselor `owner_id`: team determines Manager scope, while owner determines Counselor
responsibility/access. The approved PA5 model uses a nullable, same-organization `leads.team_id`;
the field alone does not implement safe scope or authorize release. Every Lead,
including one with `owner_id = NULL`, must have a team association when its team is known; an
unassigned owner is not an exception to Manager team scope. New Leads receive the active team
from the authenticated actor's server-derived scope. The seven existing Leads with unresolved team
association remain unchanged with `team_id = NULL`. All team-scoped Manager/Counselor operations
must exclude NULL-team Leads, including list, detail, search, duplicate checks, counts, dashboard,
reports, AI context, assignment, and mutation. Full F03 team scope may be enabled after this
quarantine is implemented across those paths and tested; T055 is optional per-Lead backfill only
when direct historical evidence is later approved. Never infer a historical team from owner,
creator, or current membership. F02/Feature 004 owns
team lifecycle and disbandment; disbandment clears Lead `team_id` while preserving `owner_id` and
history. The earlier PA3 organization-wide unassigned-Lead visibility rule is superseded for F03
by this PA5 decision. See the [F02 team-management contract](../004-staff-identity/contracts/team-management.md)
and [target lead model](../005-lead-management/data-model.md).

Per the approved Lead-management decision recorded in Feature 005/DEC-08, a Manager-created Lead
uses the Manager's trusted team as `team_id`; a Counselor-created Lead uses the Counselor's current
team and is owned by that Counselor. The existing same-team assignment changes `owner_id` only to
an active Counselor on that Manager's team; it leaves `team_id` unchanged and transfers the
approved open work and assignment history. Cross-team handover is a separate request/decision
lifecycle: the source-team Manager initiates, the destination-team Manager approves or rejects,
and only approval moves `team_id`. A staff membership change does not implicitly move Leads. Client
input cannot select a team to widen authorization. F02 disbandment is the separate lifecycle action
that clears `team_id` while retaining `owner_id`.

## Clarifications

### Session 2026-11-27

- Q: Counselor được chọn proctor nào cho placement test/trial class? → A: Counselor hoạt động cùng team hoặc chính mình.
- Q: Task nhắc gọi nên có hạn hoàn thành vào thời điểm nào? → A: Đến giờ bắt đầu appointment.
- Q: Manager có cần chọn proctor/Counselor rõ ràng trước khi xác nhận appointment không? → A: Có, Manager phải chọn proctor mỗi lần.

### PA5 cross-team Lead handover

- Chốt theo quyết định PA5: Manager team nguồn tạo yêu cầu; Manager team đích duyệt hoặc từ chối. Khi `pending`, Lead ở team nguồn và chỉ thuộc scope nguồn. Khi `rejected`, Lead và related work giữ nguyên team/owner/assignee. Khi `approved`, Lead chuyển nguyên tử sang team đích; request lifecycle và quyết định phải có lịch sử/audit.
- Đã chốt: khi duyệt, Manager đích phải chọn Counselor đang active thuộc team đích làm `owner_id`; không có trạng thái ownerless sau duyệt.
- Đã chốt: duyệt chuyển task `todo`/`doing` và appointment `scheduled` sang Counselor được chọn trong cùng transaction. Task `done`, appointment `completed`/`cancelled`, và interaction history giữ nguyên.
- Đã chốt: request pending chỉ tiết lộ Lead ID và stage, team nguồn/đích, Manager yêu cầu, ghi chú và thời điểm yêu cầu. Không tiết lộ tên/contact hoặc quyền xem Lead thông thường cho Manager đích.

## User Scenarios & Testing

These acceptance scenarios state requirements; they are not evidence of executed tests.

### User Story 1 — Capture and maintain leads (Priority: P1; UC-LM-01, UC-LM-04)

Counselors and Managers create leads and correct learner and admissions information, receiving privacy-safe duplicate warnings.

**Why this priority**: Intake and maintenance establish records used by every downstream journey.

**Independent Test**: Create and edit an in-scope lead with valid and invalid contacts, duplicate matches, and authorized/unauthorized identities; verify saved values and safe outcomes.

**Acceptance Scenarios**:
1. **Given** an eligible user and valid name, one contact method, and allowed source, **When** they create a lead, **Then** it is saved in the initial stage with its authenticated actor's active team, creator, optional owner, timestamps, and initial stage history. Counselors are assigned as owner; Managers may leave the owner empty or select an active Counselor in their team. An ownerless Lead remains scoped to its associated team.
2. **Given** invalid required fields or contact formatting, **When** the user submits, **Then** field errors appear and entered values remain available for correction.
3. **Given** a matching learner or shared guardian contact, **When** create or contact edit is submitted, **Then** a privacy-safe warning requires explicit confirmation and reveals no matching identity or contact information.
4. **Given** a failed save, **When** the request fails, **Then** no partial lead/history change is committed and the form can be retried.

### User Story 2 — Find and inspect accessible leads (Priority: P1; UC-LM-02, UC-LM-03, UC-LM-07)

Staff review a scoped, paginated list, combine filters, search quickly, and open details only within their access scope.

**Why this priority**: Staff must find records to perform admissions work safely.

**Independent Test**: Use Counselor and Manager identities against in-scope and out-of-scope leads; combine keyword, stage, owner, date, and source criteria, then open a result.

**Acceptance Scenarios**:
1. **Given** active leads in multiple team and owner scopes, **When** a Counselor opens the list, **Then** only their assigned active leads appear; a Manager sees only active leads associated with the Manager's authorized team, including ownerless leads in that team.
2. **Given** list criteria, **When** a user applies keyword, stage, Manager-only counselor, inclusive date range, or source filters, **Then** criteria combine with AND semantics without widening access scope.
3. **Given** a lead result, **When** an authorized user opens it, **Then** full details are shown; inaccessible and nonexistent identifiers disclose no protected record details.
4. **Given** a quick-search query, **When** a user searches, **Then** only accessible active leads matching supported fields are returned; no-match and empty states are clear.

### User Story 3 — Progress and archive leads (Priority: P1; UC-LM-05, UC-LM-06)

Staff advance leads through admissions stages; authorized managers archive eligible records without erasing history.

**Why this priority**: Consistent progression and lifecycle handling are core admissions tracking.

**Independent Test**: Attempt allowed/disallowed transitions, Lost without/with reason, and archive eligible/ineligible leads; inspect event history and active lists.

**Acceptance Scenarios**:
1. **Given** an accessible lead, **When** an authorized user requests a permitted transition, **Then** stage and immutable actor/time/from/to history commit atomically.
2. **Given** Lost is selected without a reason, **When** submitted, **Then** it is rejected; with a valid reason it succeeds.
3. **Given** a Manager and eligible lead, **When** archive is confirmed, **Then** the lead is hidden from active lists/search and its data/history are retained.
4. **Given** an ineligible lead or unauthorized user, **When** archive is attempted, **Then** no state changes.

### User Story 4 — Assign and hand over responsibility (Priority: P1; UC-LM-08)

Managers allocate leads to eligible Counselors within their authority, preserving history and related work according to an approved handover rule.

**Why this priority**: Clear ownership supports follow-up, workload coordination, and team boundaries.

**Independent Test**: Assign/reassign leads to active/inactive, same-team/cross-team staff; simulate stale selection and verify authorization and atomicity.

**Acceptance Scenarios**:
1. **Given** an authorized Manager with a Lead in the Manager's team and an eligible active Counselor on that team, **When** assignment is confirmed, **Then** owner changes are atomic and attributable handover events are recorded. Ownerless Leads remain in their existing team scope and can only be assigned by a Manager authorized for that team.
2. **Given** an inactive or out-of-team assignee, out-of-scope lead, or Counselor attempting reassignment, **When** submitted, **Then** it is rejected without partial change.
3. **Given** selected leads changed since selection was loaded, **When** assignment is confirmed, **Then** a conflict is returned and current ownership is preserved.
4. **Given** open tasks or appointments attached to reassigned leads, **When** reassignment commits, **Then** their ownership transfers to the new owner and completed interaction history remains unchanged; in-app notifications are sent after commit.
5. **Given** a Lead in an active source team, **When** that team's Manager requests handover to another active team, **Then** the request is `pending`, the Lead and its team/owner remain unchanged and visible only under source-team scope, and the destination Manager can review/decide the request without receiving broader source-team Lead access.
6. **Given** a pending handover, **When** the destination Manager rejects it, **Then** the request becomes `rejected`, the Lead remains in the source team, related work is unchanged, and the decision is recorded in history/audit.
7. **Given** a pending handover, **When** the destination Manager approves it with an active destination-team Counselor selected, **Then** one transaction changes the request to `approved`, moves the Lead and owner to the destination, transfers open tasks and scheduled appointments to that Counselor, and records the decision and Lead team change in history/audit; completed/cancelled work and interaction history remain unchanged.

### User Story 5 — Schedule a placement test or trial class (Priority: P1; F06/UC-003, FR-034)

An authorized Counselor or Manager schedules an appointment for an accessible Consulting or Trial lead, with a staff member, room and valid interval. The system prevents overlaps for the student or assigned staff member and records a reminder, timeline event and audit entry as one successful save.

**Independent Test**: Schedule valid placement and trial appointments, submit invalid intervals and overlapping staff/student appointments, attempt out-of-scope and invalid-stage requests, and force a save failure; inspect that only successful requests create all four records.

**Acceptance Scenarios**:
1. **Given** an active in-scope lead in Consulting or Trial, **When** an authorized user submits a placement test or trial class with an end after its start, a room and eligible Counselor, with a Manager explicitly choosing that Counselor, **Then** the scheduled appointment is saved with its lead and course context, a call-before task is assigned to that Counselor, a timeline event appears, and an audit record is committed.
2. **Given** the assigned staff member or student has another scheduled appointment whose interval overlaps, **When** a user submits the appointment, **Then** the request returns 409 with the conflicting time and staff member and creates no appointment, reminder, timeline event or audit record.
3. **Given** an end time equal to or earlier than the start, **When** a user submits, **Then** the system rejects the interval and creates no records.
4. **Given** an expired session, inactive/archived/out-of-scope lead, ineligible staff member or unsupported lead stage, **When** scheduling is attempted, **Then** the request is denied without revealing protected lead details or creating partial records.
5. **Given** any appointment, reminder, timeline or audit write fails, **When** scheduling is saved, **Then** all database writes roll back together and the user can retry the preserved input.
6. **Given** a valid schedule form, **When** the user cancels, **Then** no appointment, reminder, timeline event or audit record is created.

### Edge Cases

- Normalize phone and email consistently before duplicate comparison; shared guardian contact is a warning, not proof of duplicate learner identity.
- Filters and quick search never expose archived or inaccessible leads.
- Validate Manager scope and assignee status at commit time; concurrent writes must not silently overwrite newer state.
- Stage and archive rules must account for conversion to student without contradicting enrollment lifecycle. Canonical stages are New, Contacted, Consulting, Trial, Enrolled, Lost; map legacy statuses `new`, `contacted`, `qualified`, `trial_scheduled`, `converted`, `lost` respectively to New, Contacted, Consulting, Trial, Enrolled, Lost. Enrolled records that a Lead has completed a successful class-intake registration and is a terminal pipeline stage. If that registration is later cancelled, the registration status changes and its seat is released, but the Lead remains Enrolled. New Lead-to-Student conversions preserve the current stage until the first registration succeeds; legacy `converted` records retain their historical Enrolled mapping.
- Handle empty/no-match states, malformed IDs, expired sessions, and database failures safely.

## Requirements

### Functional Requirements

- **FR-001**: Create leads for authenticated Counselors/Managers with nonblank name, at least one of phone/email, allowed source, optional admissions context, and an optional Counselor owner. The Lead MUST receive the authenticated actor's active, server-derived team regardless of whether an owner is selected. Counselors own leads they create; Managers may leave the owner empty or select an active same-team Counselor. Ownerless leads remain within that team's scope. Support multiple courses of interest.
- **FR-002**: Normalize phone/email consistently and check all organization leads, including archived records, for contact matches before create or contact-changing edit.
- **FR-003**: Duplicate warnings are privacy-safe and require explicit confirmation; reveal no identities/contacts, including for shared guardian matches.
- **FR-004**: Enforce Counselor assigned-lead scope and Manager team-lead scope for every Lead regardless of owner state, plus an `unassigned` owner filter that narrows only the Manager's team results; provide read-only Lead record access for a former Counselor after reassignment, organization isolation, and server-side authorization. Former Counselors cannot access related tasks or appointments. Deny Admin access to Lead Management.
- **FR-005**: Provide paginated active leads, newest first by default, with masked contact values in list results.
- **FR-006**: Support name/contact keyword, stage, Manager-only Counselor and Unassigned filters, inclusive creation-date range, and source filters composed conjunctively within scope.
- **FR-007**: Provide quick search over supported lead fields, returning accessible active leads only.
- **FR-008**: Show full detail, admissions context, owner, timestamps, and authorized actions only after scope validation.
- **FR-009**: Allow authorized profile/context edits; protect stage/owner from generic edits and duplicate-check changed learner contacts.
- **FR-010**: Enforce an approved stage vocabulary/transition policy, including Lost reason and conversion consistency.
- **FR-011**: Atomically append immutable from/to stage history with actor, timestamp, and applicable reason on every successful transition.
- **FR-012**: Permit authorized Managers to soft-archive eligible non-Enrolled leads; retain records/history, include archived leads in duplicate checks, and exclude them from active views/search. Restore and specialized history views are out of scope.
- **FR-013**: Support single and bulk assignment (up to 50) with active-assignee validation, Manager same-team Lead scope and assignment limits, concurrency protection, and atomic owner updates. An ownerless Lead still requires the Manager to be authorized for its `team_id`.
- **FR-014**: Record assignment handover with actor, prior/new owner, time, and note; completed interaction history is unchanged.
- **FR-015**: Assignment displays Counselor workload, transfers open tasks and appointments, and sends in-app notifications after commit; only Managers may assign, and each Manager may select Counselors only from their own team.
- **FR-016**: Audit records every committed lead mutation in scope (create, profile edit, stage change, archive, and assignment) in the same transaction; if audit persistence fails, the business mutation and required history are rolled back.
- **FR-017**: Errors distinguish validation, authorization, not-found, conflict, and operational failure without leaking protected data.
- **FR-034 (PA3 Vision)**: Authorized Counselors and Managers can schedule placement tests and trial classes for active, accessible Consulting/Trial leads. Counselors may select self or an active same-team Counselor and default to self; Managers explicitly select an active same-team Counselor for every appointment. End must be after start. Scheduled appointments cannot overlap for the assigned Counselor or linked Student. A successful save creates the appointment, Counselor call-before task due at appointment start, Lead timeline event and audit record atomically; conflict returns 409 and failures leave no partial data. Appointment timestamps are recorded as instants and entered/displayed in `Asia/Ho_Chi_Minh` per DEC-09.
- **FR-035 (PA5 F03)**: A Lead's `team_id` MUST be stored independently from its `owner_id`, remain within the same organization, and serve as the team association used for Manager authorization even when `owner_id` is null. A Manager-created Lead uses the Manager's current active team; a Counselor-created Lead uses the Counselor's current active team and is owned by that Counselor. Counselor access continues to use the Counselor's Lead ownership rules, additionally requiring a non-NULL Lead `team_id`. `owner_id = NULL` MUST NOT bypass team scope; `team_id = NULL` MUST exclude the Lead from all team-scoped Manager/Counselor CRM operations.
- **FR-036 (PA5 F03/F02 handoff)**: Lead create, read, list, search, duplicate candidate checks, counts, dashboard/report/AI context, assignment, and mutation authorization MUST use the trusted persisted Lead team association and current staff scope; NULL-team Leads MUST be retained unchanged but excluded from those team-scoped operations. A client-supplied team identifier MUST NOT widen scope. Existing same-team Manager assignment MUST target an active Counselor on that Manager's team, change only `owner_id`, preserve `team_id`, and transfer approved open work and assignment history. Cross-team handover MUST use the separate request lifecycle in FR-038; it MUST NOT be implemented as same-team assignment or as a direct client-selected `team_id` update. Owner reassignment or staff membership changes MUST NOT implicitly change `team_id`.
- **FR-037 (PA5 F02 integration)**: On successful F02 team disbandment, the Lead's `team_id` MUST be cleared while its `owner_id` and Lead history remain unchanged. This transition participates in F02's atomic disband transaction; Feature 006 owns the Lead field and authorization semantics, and Feature 004 owns orchestration.
- **FR-038 (PA5 approved cross-team Lead handover)**: An active Manager authorized for the Lead's current source team MAY create a handover request to a different active team in the same organization. Only an active Manager authorized for the target team MAY decide that request. The persisted lifecycle is `pending` → exactly one terminal state, `rejected` or `approved`; repeat or competing decisions MUST NOT produce two outcomes. While pending, the Lead remains in the source team's scope and its `team_id`, `owner_id`, tasks, and appointments MUST NOT change; the destination Manager may access only a minimal request view (Lead ID and stage, source/destination team, requesting Manager, note and time), not contacts or ordinary Lead detail/list/search access. Rejection records the decision and audit and leaves the Lead and related work unchanged. Approval MUST require an active Counselor selected from the destination team and atomically record the terminal decision, move the Lead's `team_id` and `owner_id` to the destination, transfer `todo`/`doing` tasks and `scheduled` appointments to that Counselor, preserve completed/cancelled work and interactions, and write attributable history/audit; failures leave request, Lead, and related state unchanged. Both teams and the Lead/request/related rows MUST be revalidated under locks. Lock both team rows first in deterministic team-ID order, then the Lead row, involved Manager membership rows, selected Counselor membership row, related task rows, related appointment rows, and finally the handover request row. This follows F02 disbandment's team → Lead → membership → task → appointment → request order.

F02 snapshot team metrics MUST count only active Leads with `team_id` equal to the snapshot team;
per-Counselor counts MUST also require that team match and use `owner_id`. The snapshot MUST capture
organization-level `unscopedActiveLeads` for active, non-archived Leads with `team_id = NULL` and a
warning flag that team metrics exclude them. Neither the aggregate nor any NULL-team Lead may be
attributed to a team or Counselor. Disbandment stays unavailable until NULL-team quarantine, the
snapshot caveat/UI, and their tests are complete.

F02 also deactivates Counselors formerly assigned to the disbanded team and clears their
`users.team_id`; they remain inactive/teamless until a Manager approves a request to an active
team. This membership lifecycle belongs to Feature 004/Feature 012, not Lead ownership. Active
Managers remain attached to the disbanded team for read-only history/snapshot access.

### Key Entities

- **Lead**: Organization-owned prospective learner, contacts/admissions details, multiple course interests, source, required team association for new/mapped Leads, optional owner, stage, lifecycle state, and timestamps. Ownerless Leads are visible only to Managers authorized for their team and may be assigned only to a Counselor on that team.
- **Lead Stage History**: Append-only transition event: lead, previous/next stage, actor, timestamp, optional reason.
- **Lead Assignment/Handover**: Ownership change event: prior/new owner, actor, timestamp, note/reason, and bulk operation ID.
- **Staff/Team**: Existing active user, role, organization, team; basis for authorization and scope.
- **Activity/Audit Event**: Existing event concepts requiring aligned linkage and transactional semantics.
- **Appointment**: A placement test or trial class with scheduled interval, room, course, Lead, assigned Counselor and lifecycle status; its reminder task and timeline activity are linked to it.

## Success Criteria

- **SC-001**: All eight UC-LM-01–08 journeys map to requirements and define actors, primary flow, alternate outcomes, and prototype references; F06/UC-003 is specified separately under FR-034/DEC-09.
- **SC-002**: List loads within 2 seconds for up to 1,000 active leads; create completes within 2 seconds under normal load.
- **SC-003**: No access-scope case can read or mutate a lead outside organization/role scope.
- **SC-004**: Every committed stage/assignment change has immutable history/audit; failures leave no partial state.
- **SC-005**: Bulk assignment of up to 50 leads completes within 1 second under agreed load conditions.
- **SC-006**: Every accepted appointment has one assigned Counselor, one linked call-before task and one timeline event; no overlapping scheduled appointment for the same Counselor or Student is accepted.
- **SC-009 (PA5 F03)**: Lead authorization distinguishes team association from owner; Manager scope cannot be widened by client input, Counselor owner scope is preserved, and F02 disbandment clears only the Lead's team association while retaining its owner.

## Assumptions and PA3 Deliverable Alignment

- Reuse current session/authentication; add no public signup or tenant system.
- Lead intake is manual through the Create Lead form; a Manager may leave the owner empty, but the Lead still receives the Manager's active team.
- Canonical stages and initial stage are New; legacy status mapping is `new`→New, `contacted`→Contacted, `qualified`→Consulting, `trial_scheduled`→Trial, `converted`→Enrolled, `lost`→Lost. Enrolled is terminal and preserves the student conversion link. Review legacy row counts/exceptional values before migration.
- Part C inventory, diagram, and coverage table map the eight active Lead Management use cases to Vision requirements. Part D has PNG prototype evidence for the documented journeys.
- Part E source, end-to-end evidence, and demo are deliverables; these artifacts provide planning only. Parts A/B/F and submission evidence remain separate and must use verified team content; no placeholders or evidence are fabricated here.
- Source implementation covers the documented Lead and class-registration flows; runtime behavior remains unverified in this review.
- F06/UC-003 staff selection stays within the actor's Counselor team. Counselors default to self and may select an active teammate; Managers must explicitly select an active teammate each time. The call reminder is due by the appointment start, leaving completion timing to the Counselor.

## Use-case Traceability

| Use case | Story | Requirements |
|---|---|---|
| UC-LM-01 Create Lead | US1 | FR-001–004, FR-016–017 |
| UC-LM-02 View Lead List | US2 | FR-004–006, FR-017 |
| UC-LM-03 View Lead Detail | US2 | FR-004, FR-008, FR-017 |
| UC-LM-04 Edit Lead | US1 | FR-002–004, FR-009, FR-016–017 |
| UC-LM-05 Update Pipeline Stage | US3 | FR-004, FR-010–011, FR-016–017 |
| UC-LM-06 Archive Lead | US3 | FR-004, FR-012, FR-016–017 |
| UC-LM-07 Quick Search Lead | US2 | FR-004, FR-007, FR-017 |
| UC-LM-08 Assign/Reassign Leads | US4 | FR-004, FR-013–017 |
| F06/UC-003 Schedule Placement Test / Trial Class | US5 | FR-034 (PA3 Vision) |
