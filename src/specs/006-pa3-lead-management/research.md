# Research: PA3 Lead Management

**Date**: 2026-11-27 | **Status**: Lead-management source review retained; F06/UC-003 decisions clarified

## Findings

- PA3 Part C and Part D contain eight active Lead Management use cases (UC-LM-01–08). PA3 Vision and Part C provide traceability for the approved manual Lead-intake and handover scope.
- `src/backend/src/db/schema.sql` stores lead identity/contact and guardian fields, source, one `interested_course_id`, legacy status (`new`, `contacted`, `trial_scheduled`, `qualified`, `converted`, `lost`), owner, conversion fields, and timestamps. Inspected schema has no lead archive marker or stage-history table. The approved design adds a lead-course relation and maps legacy statuses to PA3 stages (see `spec.md`).
- `crm.routes.js` wires leads through generic `makeCrud`; owner scope is applied by `scopeClause`, and create defaults owner to the current user. Generic update allows `status` and `owner_id`, contrary to PA3 protected-field intent.
- The generic organization scope helper retains an Admin-wide branch for other modules, but the Lead router and Lead policy authorize only Manager/Counselor before scope evaluation. The current Lead assignment route is Manager-only. Earlier generic CRUD behavior did not establish bulk assignment, handover history, or atomic transfer of related work. PA3 originally allowed organization-wide Manager visibility of ownerless Leads; PA5 supersedes that exception: Manager scope is Lead `team_id` for all Leads, including ownerless Leads. Admin is denied access. Bulk (up to 50), workload display, open task/appointment transfer, and in-app notifications are in scope.
- Lead conversion to student exists. The pipeline board/stage route operates on enrollments, not PA3 lead stages.
- Audit middleware inserts after response finish in a separate query; it does not establish atomic audit with the mutation.
- `scopeClause` is generic and retains Admin organization-wide behavior for modules that permit that role; Lead routes reject Admin before invoking Lead-specific scope policies. Under the superseding PA5 policy, Managers see/assign only Leads associated with their own `team_id`, regardless of owner state; assignment targets are active Counselors on the acting Manager's team; Counselors cannot assign.
- Current schema has one course-interest FK, while PA3 Create Lead says multi-select; approved design supports multiple interests.
- PNG prototypes are the Part D evidence format; active use-case links are checked against the prototype tree.
- F06/UC-003 Part D and FR-034/DEC-09 require the appointment interval, room, assigned proctor/Counselor, overlap rejection, reminder task and Lead timeline event. UI-01 confirms appointment type, Lead/course context, one date, start/end times, room, and assigned staff fields; it prepopulates the Lead and course context.
- Existing migration 0007 already creates `appointments` for assignment handover and a durable notification outbox. The appointment has `owner_id`, title, start and lifecycle, but no type/end/room/course fields or links to its task and timeline activity. Existing `tasks`, `activities`, and transaction-aware `appendAudit` are the correct persistence collaborators.
- Existing appointments transfer by `owner_id` during lead reassignment; reminders transfer through the current open-task assignment update. The F06 extension therefore uses `owner_id` for the proctor/Counselor and remains compatible with UC-LM-08.

## Design decisions

1. Reuse current stack, auth, `org_id`, staff/team identities, activity/audit concepts, and immutable migrations.
2. Use explicit lead workflow services for transition/archive/assignment rather than generic mutation semantics.
3. Resolve transaction-aware history/audit guarantees before claiming successful changes.
4. Apply approved stage mapping, archive/duplicate policy, multi-course interest, and handover scope before final schema/API design; migration and transaction mechanics remain to be designed.
5. Keep Lead intake manual; Managers may create Leads without an owner and assign them later.
6. Extend, do not replace, the 0007 appointment table; add type, end, room, course context, and organization-safe reminder/timeline references through a new forward-only migration. Keep legacy appointment types unspecified. Backfill missing legacy end times by one hour only as a compatibility fallback for interval comparisons; historical durations are unknown, so this value is not an approved historical or business duration.
7. Counselor staff choices are self or active same-team Counselors, defaulting to self; Manager must explicitly select an active same-team Counselor on every appointment. These are recorded in [spec.md](spec.md#clarifications).
8. Reminder `due_at` equals appointment start, the latest completion deadline for calling before the appointment; no separate fixed lead time is specified in FR-034/Part D.
9. Use transaction-scoped advisory locks for the selected staff member and linked Student identity before overlap reads. Use half-open intervals (`existing.start < requested.end` and `existing.end > requested.start`) so adjacent appointments do not conflict and any positive overlap does.
10. Reject overlaps only against `scheduled` appointments. Use `converted_student_id` as the Student conflict identity where present; otherwise the active Lead is the learner identity. Appointment completion does not alter the Lead stage.

## F06/UC-003 verification inputs

- Backend runtime: Node.js 22+, Express, PostgreSQL, current `tx` helper and migration runner.
- Frontend: existing React/Vite app and shared authenticated Axios client.
- Authorization: current session identity; Counselor-owned Lead scope; Manager Lead-team scope including ownerless Leads; active same-team Counselor assignment; Admin denied.
- Data boundary: conflict details return only conflicting interval and staff name; check Lead scope before querying participant conflicts.
- Persistence: appointment, reminder task, `activities` timeline row and success audit are one transaction; transaction failure rolls the set back.
- Existing BE-03 API contract maps appointment workflow to BE-30/31 and interaction/task/timeline to BE-32–35. F06/UC-003 primarily aligns with BE-30/31 and reuses task/timeline infrastructure; the absent global requirements/roadmap means the original dependency order cannot be verified here.

See [attention.md](attention.md) for unresolved decisions and PA3 deliverable conflicts.

## PA5 F03 team-association alignment — 2026-12-12

- Reuse the approved Feature 005/DEC-08 rule: Lead team association is distinct from Counselor
  owner. A Manager-created Lead uses the authenticated Manager's current team; a Counselor-created
  Lead uses the Counselor's current active team and is owned by that Counselor; Manager-created
  Leads retain the Manager's active team even when ownerless. Manager handover targets
  an active Counselor on the Manager's team, transfers approved open work/history, and changes
  `owner_id` only. It does not change `team_id`; staff membership changes do not implicitly move
  Leads. The PA3 organization-wide ownerless-Lead exception is superseded by the PA5 team-scope
  decision. Backfill uses reliable historical evidence only; unresolved legacy rows remain
  unmapped until authorized mapping before full F03 scope.
- Add `leads.team_id` as a same-organization team reference, with server-derived writes and
  Manager authorization by that field. F02/Feature 004 owns disband orchestration and clears only
  this field while preserving Lead owner/data/history.
- The current schema has no `leads.team_id`. Preserve existing records and do not infer historical
  team ownership from a mutable current owner. A read-only data review must establish a safe
  backfill/nullable rollout before applying the additive migration; this is a deployment gate,
  not a new business rule.
- Existing `tx`, `appendAudit`, lead assignment/handover, and task/appointment transfer services
  are the local design patterns. No new dependency or service architecture is required.
