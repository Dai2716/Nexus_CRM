# Feature Specification: PA3 Lead Management

**Feature Branch**: `006-pa3-lead-management`  
**Created**: 2026-11-05  
**Status**: Implemented; focused F06/UC-003 API acceptance and the backend integration suite (43/43) passed. The unrelated unit shutdown failure and outstanding browser UI checks are recorded in [verification.md](verification.md).

## Scope and source of truth

This feature covers the eight PA3 Lead Management use cases UC-LM-01 through UC-LM-08 and F06/UC-003 appointment scheduling under FR-034/DEC-09. Lead intake is performed through the manual Create Lead form. A Manager may leave a manually created Lead unassigned and later assign it through UC-LM-08. PA3 materials define the journeys; current `src/` establishes existing implementation only.

PA3 defines Manager and Counselor as the only actors for lead management. Admin is not authorized to access Lead Management. Existing authentication, organization boundaries, and Manager team scope remain mandatory.

## Clarifications

### Session 2026-11-27

- Q: Counselor được chọn proctor nào cho placement test/trial class? → A: Counselor hoạt động cùng team hoặc chính mình.
- Q: Task nhắc gọi nên có hạn hoàn thành vào thời điểm nào? → A: Đến giờ bắt đầu appointment.
- Q: Manager có cần chọn proctor/Counselor rõ ràng trước khi xác nhận appointment không? → A: Có, Manager phải chọn proctor mỗi lần.

## User Scenarios & Testing

These acceptance scenarios state requirements; they are not evidence of executed tests.

### User Story 1 — Capture and maintain leads (Priority: P1; UC-LM-01, UC-LM-04)

Counselors and Managers create leads and correct learner and admissions information, receiving privacy-safe duplicate warnings.

**Why this priority**: Intake and maintenance establish records used by every downstream journey.

**Independent Test**: Create and edit an in-scope lead with valid and invalid contacts, duplicate matches, and authorized/unauthorized identities; verify saved values and safe outcomes.

**Acceptance Scenarios**:
1. **Given** an eligible user and valid name, one contact method, and allowed source, **When** they create a lead, **Then** it is saved in the initial stage with creator, owner (if selected), timestamps, and initial stage history. Counselors are assigned as owner; Managers may leave the lead unassigned or select an active Counselor in their team. Every Manager in the organization can view and assign unassigned leads, but may assign them only to an active Counselor on their own team.
2. **Given** invalid required fields or contact formatting, **When** the user submits, **Then** field errors appear and entered values remain available for correction.
3. **Given** a matching learner or shared guardian contact, **When** create or contact edit is submitted, **Then** a privacy-safe warning requires explicit confirmation and reveals no matching identity or contact information.
4. **Given** a failed save, **When** the request fails, **Then** no partial lead/history change is committed and the form can be retried.

### User Story 2 — Find and inspect accessible leads (Priority: P1; UC-LM-02, UC-LM-03, UC-LM-07)

Staff review a scoped, paginated list, combine filters, search quickly, and open details only within their access scope.

**Why this priority**: Staff must find records to perform admissions work safely.

**Independent Test**: Use Counselor and Manager identities against in-scope and out-of-scope leads; combine keyword, stage, owner, date, and source criteria, then open a result.

**Acceptance Scenarios**:
1. **Given** active leads in multiple ownership scopes, **When** a Counselor opens the list, **Then** only their assigned active leads appear; a Manager sees their team's active leads and all unassigned active leads in the organization.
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
1. **Given** an authorized Manager with a Lead in scope and an eligible active Counselor on the Manager's team, **When** assignment is confirmed, **Then** owner changes are atomic and attributable handover events are recorded. Any Manager may assign unassigned organization leads, but only to Counselors on their own team.
2. **Given** an inactive or out-of-team assignee, out-of-scope lead, or Counselor attempting reassignment, **When** submitted, **Then** it is rejected without partial change.
3. **Given** selected leads changed since selection was loaded, **When** assignment is confirmed, **Then** a conflict is returned and current ownership is preserved.
4. **Given** open tasks or appointments attached to reassigned leads, **When** reassignment commits, **Then** their ownership transfers to the new owner and completed interaction history remains unchanged; in-app notifications are sent after commit.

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

- **FR-001**: Create leads for authenticated Counselors/Managers with nonblank name, at least one of phone/email, allowed source, optional admissions context, and an optional owner. Counselors own leads they create; Managers may leave a lead unassigned or select an active same-team Counselor. All Managers in the organization can view and assign unassigned leads, while assignment targets remain limited to Counselors on the acting Manager’s team. Support multiple courses of interest.
- **FR-002**: Normalize phone/email consistently and check all organization leads, including archived records, for contact matches before create or contact-changing edit.
- **FR-003**: Duplicate warnings are privacy-safe and require explicit confirmation; reveal no identities/contacts, including for shared guardian matches.
- **FR-004**: Enforce Counselor assigned-lead scope and Manager team-lead scope, with organization-wide visibility and an `unassigned` list filter for Managers, read-only Lead record access for a former Counselor after reassignment, organization isolation, and server-side authorization. Former Counselors cannot access related tasks or appointments. Deny Admin access to Lead Management.
- **FR-005**: Provide paginated active leads, newest first by default, with masked contact values in list results.
- **FR-006**: Support name/contact keyword, stage, Manager-only Counselor and Unassigned filters, inclusive creation-date range, and source filters composed conjunctively within scope.
- **FR-007**: Provide quick search over supported lead fields, returning accessible active leads only.
- **FR-008**: Show full detail, admissions context, owner, timestamps, and authorized actions only after scope validation.
- **FR-009**: Allow authorized profile/context edits; protect stage/owner from generic edits and duplicate-check changed learner contacts.
- **FR-010**: Enforce an approved stage vocabulary/transition policy, including Lost reason and conversion consistency.
- **FR-011**: Atomically append immutable from/to stage history with actor, timestamp, and applicable reason on every successful transition.
- **FR-012**: Permit authorized Managers to soft-archive eligible non-Enrolled leads; retain records/history, include archived leads in duplicate checks, and exclude them from active views/search. Restore and specialized history views are out of scope.
- **FR-013**: Support single and bulk assignment (up to 50) with active-assignee validation, Manager same-team limits, organization-wide visibility of unassigned leads, concurrency protection, and atomic owner updates.
- **FR-014**: Record assignment handover with actor, prior/new owner, time, and note; completed interaction history is unchanged.
- **FR-015**: Assignment displays Counselor workload, transfers open tasks and appointments, and sends in-app notifications after commit; only Managers may assign, and each Manager may select Counselors only from their own team.
- **FR-016**: Audit records every committed lead mutation in scope (create, profile edit, stage change, archive, and assignment) in the same transaction; if audit persistence fails, the business mutation and required history are rolled back.
- **FR-017**: Errors distinguish validation, authorization, not-found, conflict, and operational failure without leaking protected data.
- **FR-034 (PA3 Vision)**: Authorized Counselors and Managers can schedule placement tests and trial classes for active, accessible Consulting/Trial leads. Counselors may select self or an active same-team Counselor and default to self; Managers explicitly select an active same-team Counselor for every appointment. End must be after start. Scheduled appointments cannot overlap for the assigned Counselor or linked Student. A successful save creates the appointment, Counselor call-before task due at appointment start, Lead timeline event and audit record atomically; conflict returns 409 and failures leave no partial data. Appointment timestamps are recorded as instants and entered/displayed in `Asia/Ho_Chi_Minh` per DEC-09.

### Key Entities

- **Lead**: Organization-owned prospective learner, contacts/admissions details, multiple course interests, source, optional owner, stage, lifecycle state, and timestamps. Unassigned leads are visible to all Managers in the organization and may be assigned only to a Counselor on the acting Manager’s team.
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

## Assumptions and PA3 Deliverable Alignment

- Reuse current session/authentication; add no public signup or tenant system.
- Lead intake is manual through the Create Lead form; a Manager may leave a created Lead unassigned.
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
