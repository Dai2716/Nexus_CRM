# Feature Specification: Lead Management

**Feature Branch**: `005-lead-management`
**Created**: 2026-11-04
**Status**: Draft
**Input**: User description: "$speckit-specify Lead Management for Nexus CRM: CRUD leads (create, read, update, soft-delete), search and filter by stage/counselor/date/source, pipeline stage transitions with history, duplicate detection on phone/email, role-based access (Counselor sees own leads, Manager sees all team leads), quick global search bar. Actors: Counselor, Manager."

**Scope traceability**: BE-21–24 (lead creation, scoped list/detail/edit/archive, assignment, pipeline and stage history), extending the approved lead-admissions roadmap. Quick search is included as a lead-discovery journey. Dependencies remain BE-11–14 and BE-18–20; this specification does not authorize implementation ahead of those dependencies or combine their work into one implementation task.

## PA5 F03 target-model decision (2026-12-12)

This dated target-model addendum supersedes the earlier PA3 organization-wide visibility exception
for ownerless Leads. Every new Lead, including one with no Counselor owner, has a team association
derived from the authenticated actor's active team. Manager scope always follows Lead `team_id`;
`owner_id = NULL` does not bypass it. Counselor access remains owner-scoped. Only reliable
historical evidence may be used to backfill legacy team associations; do not infer from current
owner or creator. Unresolved legacy rows stay unmapped until an authorized mapping is approved
before full F03 team scope is enabled. No default-team assignment is allowed. F02 clears
`team_id` on disbandment while preserving `owner_id` and Lead history. Feature 006 owns the
implementation-facing F03 contract.

## User Scenarios & Testing

### User Story 1 - Create and maintain leads (Priority: P1)

As a Counselor or Manager, I need to create and maintain prospective learner records so that the team can keep accurate, actionable contact and admissions information.

**Why this priority**: A reliable lead record is the foundation for follow-up and the pipeline.

**Independent Test**: Create a lead with valid contact information, retrieve it, update an editable field, and archive it; confirm that archived records are retained and absent from normal active results.

**Acceptance Scenarios**:

1. **Given** an authenticated Counselor, **When** they create a valid lead, **Then** it is assigned to that Counselor and starts in New.
2. **Given** an authenticated Manager, **When** they create a valid lead, **Then** the lead is associated with their team and an allowed owner or remains unassigned according to the assignment flow.
3. **Given** an accessible active lead, **When** an authorized user edits allowed contact or admissions fields, **Then** the saved values are visible on the lead detail.
4. **Given** an active lead, **When** its Manager archives it, **Then** the lead is retained as archived, is excluded from default active lists and search, and is not hard-deleted.
5. **Given** a Counselor attempts to access or modify another Counselor's lead, **When** the request is made, **Then** the lead's data is not disclosed and the action is denied.

---

### User Story 2 - Find and review scoped leads (Priority: P1)

As a Counselor or Manager, I need to find leads by useful attributes and quickly open a matching record while seeing only leads I am authorized to access.

**Why this priority**: Staff need to locate the right prospective learner without exposing another team's data.

**Independent Test**: Seed records across two teams and owners, then exercise list filters and the global search as each role; verify both matching and scope.

**Acceptance Scenarios**:

1. **Given** a Counselor, **When** they open the lead list, **Then** only leads assigned to them are returned.
2. **Given** a Manager, **When** they open the lead list, **Then** leads in their team are returned, and a counselor filter narrows those results without expanding their scope.
3. **Given** a scoped lead list, **When** a user combines stage, counselor (where permitted), creation-date range, source, and keyword criteria, **Then** only records matching all selected criteria are returned.
4. **Given** an authenticated user uses the global search bar, **When** they search by lead name, phone, or email, **Then** matching accessible active leads are shown and opening a result respects the same access checks.
5. **Given** no accessible lead matches, **When** search or filters are applied, **Then** the system returns an empty result without revealing inaccessible matches.

---

### User Story 3 - Move a lead through the pipeline (Priority: P1)

As an authorized Counselor or Manager, I need to record valid pipeline transitions so that the team can understand each lead's current state and prior progress.

**Why this priority**: Pipeline state drives follow-up and gives the team a trustworthy record of outcomes.

**Independent Test**: Move a lead through permitted stages, inspect its history, then attempt invalid, stale, repeated, and reasonless transitions.

**Acceptance Scenarios**:

1. **Given** a lead in a pre-enrollment stage, **When** its authorized owner or Manager advances it through an allowed transition, **Then** the current stage changes and one immutable history event records actor, prior stage, new stage, time, and any required reason.
2. **Given** a transition to Lost, **When** no reason is supplied, **Then** the transition is rejected and current stage/history remain unchanged.
3. **Given** a Lost lead, **When** a Counselor attempts to reopen it, **Then** the transition is denied; **When** a Manager reopens it to New with a reason, **Then** the transition and history are recorded.
4. **Given** an Enrolled lead, **When** a user attempts another stage transition, **Then** the request is rejected because Enrolled is terminal.
5. **Given** the requested current stage is stale, **When** a transition is submitted, **Then** the update is rejected without adding a history event; retrying the same stage does not create duplicate history.

---

### User Story 4 - Detect possible duplicate contacts (Priority: P2)

As a Counselor or Manager, I need the system to identify an existing lead with the same learner phone or email when I create or edit a lead so that the team can avoid accidental duplicate records.

**Why this priority**: Duplicate contacts fragment follow-up and reporting, while duplicate handling must not expose out-of-scope personal information.

**Independent Test**: Create a lead, then submit another lead and an edit with matching normalized phone/email; verify duplicate detection uses only authorized information and follows the selected handling policy.

**Acceptance Scenarios**:

1. **Given** a lead submission whose normalized learner phone or case-insensitive email matches an existing learner contact, **When** duplicate detection runs, **Then** the system identifies a possible duplicate without disclosing an inaccessible lead's identity or contact details.
2. **Given** a shared guardian contact matches, **When** duplicate detection runs, **Then** it is treated as a warning and does not identify the guardian as a duplicate learner.
3. **Given** an edit that changes phone or email, **When** duplicate detection runs, **Then** it excludes the lead being edited from its own matches.
4. **Given** a duplicate match, **When** the user is shown the warning, **Then** they must explicitly confirm before the lead can be created or updated; canceling leaves the record unchanged.

---

### Edge Cases

- A phone number matches after Vietnamese phone normalization, or an email matches after trimming and case normalization.
- Phone and email point to different existing leads; the system must report a possible duplicate without merging or overwriting either record.
- A potential duplicate belongs to another team; no inaccessible lead details are disclosed.
- A lead is archived while a user has it open or while a stage transition is being submitted.
- The Manager's counselor filter names a counselor outside the Manager's team.
- A date-only filter includes the entire selected end date in Asia/Ho_Chi_Minh business time.
- A transition is retried after a concurrent update or after an earlier transition already succeeded.
- A lead is already Lost, Enrolled, or archived when a mutation is submitted.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST allow authenticated Counselors and Managers to create a lead with a nonblank learner name and at least one usable learner contact method, plus an allowed source and optional admissions details.
- **FR-002**: The system MUST assign a Counselor-created lead to that Counselor. A Manager MUST be able to create and assign leads only within the Manager's team, consistent with the assignment workflow.
- **FR-003**: The system MUST let authorized users read lead lists and details and update allowed lead fields; stage, owner, team, actor, and history MUST be changed only through their dedicated authorized actions.
- **FR-004**: The system MUST provide soft-delete/archive for authorized Manager users, retain the lead and its history, exclude archived leads from default active lists and search, and never hard-delete lead history.
- **FR-005**: The system MUST enforce scope on every list, detail, filter, search, count, and mutation: Counselors access only their assigned leads; Managers access only their team's leads. Client-supplied owner/team filters MUST NOT grant access.
- **FR-006**: The system MUST support filtering by pipeline stage, authorized counselor/owner, creation date range, and source; combined filters MUST narrow results together.
- **FR-007**: The system MUST support keyword search by learner name, phone, and email in the lead list and the global search bar. Search results MUST be limited to authorized, active leads.
- **FR-008**: The system MUST detect possible learner-contact duplicates by normalized Vietnamese phone and trimmed, case-insensitive email during create and when edited contact values change. It MUST show a warning and require explicit user confirmation to proceed; canceling MUST leave data unchanged. It MUST NOT auto-merge or overwrite records.
- **FR-009**: The system MUST treat a matching shared guardian contact as a warning rather than a duplicate learner match, and MUST NOT expose out-of-scope lead or guardian contact details.
- **FR-010**: The system MUST enforce the approved stage transitions: New → Contacted → Consulting → Trial → Enrolled; Consulting → Enrolled may skip Trial; any pre-Enrolled stage may transition to Lost only with a reason; only a Manager may reopen Lost → New with a reason; Enrolled is terminal.
- **FR-011**: The system MUST record immutable history for each successful stage change, including actor, prior and new stage, event time, and required reason. A same-stage retry MUST NOT add history; stale transitions MUST fail without partial changes.
- **FR-012**: The system MUST provide an empty result when no accessible records match and MUST NOT reveal whether an inaccessible record exists.
- **FR-013**: The system MUST retain lead organization boundaries and preserve existing records; no lead or history hard-delete is permitted.

### Key Entities

- **Lead**: A prospective learner contact and admissions record, with source, owner/team, current stage, creation/update times, and active or archived state.
- **Stage history event**: An immutable account of a successful stage transition, including prior/new stage, actor, time, and reason when required.
- **Staff member**: An active Counselor or Manager whose role and team determine lead access and permitted actions.
- **Duplicate match**: A possible contact match based on normalized learner phone or email; a shared guardian contact can produce a warning but is not a learner match.

## Success Criteria

### Measurable Outcomes

- **SC-001**: In acceptance scenarios, 100% of lead list, detail, search, and mutation requests return data only within the caller's approved role and team scope.
- **SC-002**: A user can find an accessible lead by name, phone, or email and narrow list results using stage, counselor, date range, and source filters.
- **SC-003**: Every successful stage transition has exactly one corresponding immutable history event; rejected or same-stage transitions have none.
- **SC-004**: Archived records remain retained and do not appear in default active lists or global search.
- **SC-005**: Duplicate detection identifies matching normalized learner phone/email during create and changed-contact edits, without merging records or disclosing inaccessible records.

## Assumptions

- Existing authentication supplies the current active staff identity, role, and team; this feature does not introduce new actors or roles.
- Approved DEC-03 contact handling applies: trim contact values, compare email case-insensitively, normalize valid Vietnamese phones to +84, and preserve display values.
- Approved DEC-04 stage rules and Asia/Ho_Chi_Minh business-date semantics apply.
- Archive means a retained soft-deleted lead hidden from default active views; archive does not erase stage history.
- Manager access is team-scoped; counselor filters narrow that scope. A Counselor-created lead belongs to that Counselor.
- Learner contact requirements, duplicate matching, and stage behavior follow the approved backend requirements and contract; this spec does not authorize data migration or destructive cleanup.
- Duplicate handling is a feature decision: matching learner phone/email warns, and proceeding requires explicit confirmation. This does not auto-merge or overwrite records.
- Performance targets are those approved in BE-03 and measured later under BE-49; this specification does not claim they are verified.
