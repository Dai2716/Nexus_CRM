# Lead Management API Contract (Proposed)

**Status**: Implementation contract. Lead CRUD, scoped list/search/detail, stage/archive, assignment, class-intake management, Lead-to-Student conversion, and atomic class registration routes are implemented. Runtime verification and related user-interface work are pending.

All operations require current authenticated staff identity, organization scope, validation, safe errors, and server-side authorization. Never trust client-supplied actor, org, creator, or role.

**PA5 F03 team association**: `leads.team_id` is an approved target field, independent of
`owner_id`; it is the Manager scope key for every Lead, including ownerless Leads. T054 defines the
nullable same-organization field; the column alone does not implement or activate safe team scope.
New Lead creation derives an active team from the
authenticated actor's validated scope; clients cannot select it. F02/Feature 004 clears only
`team_id` when disbanding a team and preserves `owner_id` and history atomically. Manager
same-team assignment changes `owner_id` only within the acting Manager's team, transfers approved
open work/history, and leaves `team_id` unchanged. Cross-team handover is a separate request and
decision lifecycle specified below; it is not the same-team assignment operation. Staff membership
changes do not implicitly move Leads. The earlier PA3 organization-wide ownerless-Lead exception is superseded. The 2026-12-13
approved decision retains unresolved Leads with `team_id = NULL`; T055 backfill is optional per
Lead after direct historical evidence and row-level approval, not a prerequisite for F03 scope.
See [F02 contract](../../004-staff-identity/contracts/team-management.md)
and [Feature 006 data model](../data-model.md).

**NULL-team legacy isolation (approved 2026-12-13)**: Do not delete unresolved Leads or change
their `owner_id`; do not infer a team from owner, creator, or current membership. For every
Manager/Counselor team-scoped CRM path, first exclude `team_id IS NULL`: list/detail/search,
duplicate candidate checks, filters/counts, dashboard/report aggregates, AI context, assignment,
and every mutation or derived CRM view. Counselor ownership by `owner_id` does not override this
exclusion. This allows full team-scope activation after these protections are implemented and
tested, without migration 0017 or backfilling the unresolved rows.

## PA5 cross-team Lead handover (approved lifecycle; API paths proposed)

This lifecycle is separate from `PATCH /api/leads/:id/assignment`, which remains a same-team,
owner-only operation. The source-team Manager initiates a request for an in-scope Lead to move to a
different active team in the same organization. Only the Manager currently authorized for the
destination team may decide it. Counselors and Admin cannot initiate or decide a handover.

| Operation | Proposed route | Required behavior |
|---|---|---|
| Request handover | `POST /api/leads/:id/team-handover-requests` | Source-team Manager only. Validate the Lead's non-NULL current `team_id` is in the Manager's scope; validate the requested destination is active, distinct, and in the same organization. Create a `pending` request and audit it transactionally. Do not change Lead `team_id`/`owner_id`, task/appointment assignees, or Lead visibility. |
| Review pending requests | `GET /api/team-handover-requests?status=pending` | Destination-team Manager only; return requests whose destination is in that Manager's current team scope. The minimal view contains Lead ID and stage, source/destination team IDs and names, requester ID/name, request note and time. Do not include Lead name or contact fields, and do not grant ordinary Lead detail/list/search access. |
| Decide | `POST /api/team-handover-requests/:id/decision` | Destination-team Manager only; accept `decision` of `approve` or `reject` and require the request still be `pending`. Approval requires `owner_id` for an active Counselor on the destination team. A reject atomically records `rejected`, decision actor/time and audit while leaving Lead and related work unchanged. An approve atomically records `approved`, moves Lead `team_id` and `owner_id` to the destination, transfers `todo`/`doing` tasks and `scheduled` appointments to the selected Counselor, and writes handover history/audit. Done tasks, completed/cancelled appointments, and interaction history remain unchanged. Concurrent or repeated decisions cannot both succeed; return a conflict for an already-decided request. |

The request has exactly one lifecycle: `pending` → `rejected` or `approved`; terminal states do
not reopen. While pending, the Lead remains in source-team scope and is excluded from the
destination team's ordinary Lead APIs. The pending request view is limited to Lead ID and stage,
source/destination team IDs and names, requester ID/name, request note and time; it omits Lead name
and contact fields. Reject leaves Lead owner/team and all related task and appointment
rows/assignees untouched. Approve requires an active Counselor selected from the destination team
and commits the request decision, Lead team/owner change, transfer of `todo`/`doing` tasks and
`scheduled` appointments to that Counselor, and required history/audit in one transaction; on
failure all of them roll back. Done tasks, completed/cancelled appointments, and interaction
history remain unchanged. Related work is scoped through the parent Lead after approval.

For both-team consistency and compatibility with F02 disbandment, lock the source and destination
team rows first in deterministic team-ID order, then the Lead row, involved Manager membership
rows, the selected Counselor membership row, related task rows,
related appointment rows, and finally the handover request row. Revalidate active teams, current
Lead source team, organization, Manager authorization, and request state under those locks. This
follows F02's team → Lead → membership → task → appointment → request order; do not lock the request
before a team or Lead row. These are target contract rules, not a claim that routes or persistence
are implemented.

| Operation | Proposed route | Required behavior |
|---|---|---|
| List | `GET /api/leads` | Active leads only. Apply organization scope first (Manager: non-NULL Lead `team_id` equals the Manager's authorized team regardless of `owner_id`; Counselor: own leads by `owner_id` only when Lead `team_id` is non-NULL), then all supplied filters conjunctively. Admin is denied access to Lead Management. Accept `q` (trimmed learner name/phone/email substring, 2–100 characters), `stage` (one canonical slug), `source`, inclusive UTC `createdFrom`/`createdTo` dates (`YYYY-MM-DD`), and `ownerId` for Managers only (an active Counselor ID or `unassigned`, which only narrows the team scope). Reject malformed/unsupported values with 400; an inverted date range is invalid. Order newest first by `created_at DESC, id DESC`. `page` defaults to 1 and `limit` to 20; require positive integers and cap `limit` at 100. Return `{data,total,page,limit}`; `total` is the count after identical scope and filters and must be read from the same database snapshot as the page. Include the current Counselor name or `Unassigned`; list contact fields are masked: phone retains only its final four digits; email retains its first local-part character and full domain (`j***@example.com`); null stays null. |
| Create | `POST /api/leads` | Accept `full_name`, `phone`, `email`, `guardian_name`, `guardian_phone`, `guardian_email`, `dob`, allowed `source` (`Walk-in`, `Referral`, `Facebook`, `Website`, `Phone Call`, `Other`), `course_ids`, `learning_needs`, `notes`, optional Manager-only `owner_id`, and optional `duplicate_confirmation_token`. The Lead `team_id` is always derived server-side from the authenticated Manager's or Counselor's active team, including when a Manager leaves `owner_id` null; clients cannot supply it. Normalize phone to Vietnamese E.164 and email to lowercase/trimmed form; owner may be null only for Manager-created leads; duplicate candidate checks include archived leads with non-NULL `team_id` and learner/guardian contact fields, but exclude every NULL-team Lead. When an accessible match exists without confirmation, return privacy-safe 409 `DUPLICATE_CONFIRMATION_REQUIRED` with a single-use five-minute token; the token is bound to actor, organization, operation, and normalized contacts. Counselor owner is self; a Manager may leave the owner empty or choose an active same-team Counselor. Commit lead, multi-course relations, initial stage history, and required audit atomically. Creator, organization, team, and initial stage are server-derived. |
| Detail | `GET /api/leads/:id` | Check organization/role and require non-NULL Lead `team_id` before applying Lead-team (Manager) or Counselor-owner scope and before loading full contacts, course details, creator/owner/team metadata, stage and assignment history. A former owner Counselor may read an associated Lead after reassignment, but receives no mutation actions and cannot access related tasks or appointments. Return action flags and allowed stage targets derived from role and lifecycle state; NULL-team, inaccessible, and absent IDs return the same 404 response. |
| Edit | `PATCH /api/leads/:id` | Accept only profile/context fields (`full_name`, `dob`, learner/guardian contacts, `source`, `course_ids`, `learning_needs`, `notes`) and required `expected_version`; reject owner, stage, archive, creator, and history fields. On contact change, normalize contacts and check accessible same-organization leads including archived records with non-NULL `team_id`, excluding this lead and all NULL-team Leads. A match without an `edit` confirmation token returns privacy-safe 409 `DUPLICATE_CONFIRMATION_REQUIRED`; continue with the single-use five-minute token bound to actor, organization, operation, and normalized contacts. Return 409 on stale version, 404 outside scope, and 400 for invalid values. An unchanged profile is a no-op. Commit profile/course updates and required audit atomically. |
| Stage | `PATCH /api/leads/:id/stage` | Stage, required `expected_version`, optional reason; New→Contacted/Lost; Contacted→Consulting/Lost; Consulting→Trial/Lost; Trial→Lost; Lost→New for Managers only. Require reasons entering Lost or reopening Lost. Direct Enrolled requests return 409 `CLASS_REGISTRATION_REQUIRED`; only successful class registration changes the Lead stage to Enrolled and writes stage history/audit in the same transaction. Commit other stage/history/audit writes atomically. |
| Archive | `POST /api/leads/:id/archive` | Manager authorization, reject Enrolled leads, soft archive and attributable audit; archived rows remain duplicate-check candidates but are excluded from active views/search. No restore route. |
| Convert Lead | `POST /api/leads/:id/convert` | Create one Student record and link it to the Lead; create/link the Guardian when supplied. Require an active, in-scope Lead in Consulting or Trial that has not already been converted. Preserve the current Lead stage; do not mark it Enrolled. |
| Class intakes | `GET /api/class-intakes?courseId=...` | Return organization-scoped intakes with course, schedule, status, occupancy, capacity, remaining seats, and availability. Counselors and Managers may read; only Managers may create/update. A capacity update below occupancy returns 409. |
| Register student | `POST /api/leads/:id/registrations` | Accept `class_intake_id`. Require an in-scope active Lead already linked to a Student and a matching open class intake. Lock the intake row, reject a full class or duplicate active student/intake registration, then create the registration, increment occupancy, change the Lead stage to Enrolled, append stage history, and audit in one transaction. Any failure rolls back all changes. |
| Student registrations | `GET /api/registrations?studentId=...` | Return registration history for a Student within the caller's org/owner scope, including class, course, status, occupancy, and cancellation metadata. |
| Cancel registration | `PATCH /api/registrations/:id/cancel` | Manager only. Require a nonblank reason; lock the active registration and intake, mark the registration cancelled, release exactly one seat, retain cancellation history, and write audit atomically. Do not change the Lead's Enrolled stage. Reject repeat cancellation or inconsistent occupancy without partial updates. |
| Schedule appointment | `POST /api/leads/:id/appointments` | Counselor/Manager only; require a current, active, in-scope Lead in Consulting or Trial. Accept `appointment_type` (`placement_test` or `trial_class`), offset-aware `start_at`/`end_at`, nonblank `room`, and optional `owner_id`. A Counselor may assign self or an active same-team Counselor and defaults to self; a Manager must explicitly select an active same-team Counselor for every appointment. Require `end_at > start_at`. Reject any overlapping `scheduled` interval for the same assigned staff member or linked Student with 409 `APPOINTMENT_TIME_CONFLICT` and conflict time/staff details. Commit appointment, call-before task assigned to the selected Counselor with `due_at` at the appointment start, Lead timeline activity, and audit atomically. Any failure leaves no partial records. Return the appointment and reminder task. |
| Upcoming appointments | `GET /api/appointments` | Counselor sees scheduled appointments assigned to self; Manager sees appointments assigned to self and active Counselors in their team. Optional offset-aware `from`, `to` bounds and `limit` 1–100; default `from` is now and default limit is 100. Admin is denied. Return Lead, course, room, interval and assigned Counselor for the calendar. |
| Quick search | `GET /api/leads/search?q=...` | Require trimmed `q` of 2–100 characters; search learner name/phone/email substring only. Apply the same organization/role scope, require non-NULL `team_id`, and apply the active-only rule before matching. Return at most 20 newest matches (`created_at DESC, id DESC`), with masked contact fields and the same limited list summary shape; return an empty `data` array for no matches. |
| Assignment workload | `GET /api/leads/assignment/workload` | Managers receive active Counselors on their team. Admin is denied access to Lead Management. Include each Counselor's count of active leads in New, Contacted, Consulting, or Trial whose non-NULL `team_id` matches the Manager's team and whose `owner_id` is that Counselor. |
| Assign | `PATCH /api/leads/:id/assignment` | Assignee/note/version; active same-organization checks; only Managers may assign Leads with non-NULL `team_id` within their own team, whether owner is null or populated. NULL-team Leads are inaccessible and cannot be assigned. Assignment targets must be active Counselors on the acting Manager's team. Admin is denied access to Lead Management. Change `owner_id` only; do not change `team_id`. Transfer approved open tasks and scheduled appointments and record handover/activity/audit. Require a note of at least 10 characters for Enrolled/Lost leads. Queue a retryable in-app notification in the assignment transaction, deliver after commit, and include `notification_delivery` state in the response. |
| Bulk assign | `POST /api/leads/assignments` | `owner_id`, optional `note`, and `leads` containing 1–50 `{id, expected_version}` entries; same role/team rules and non-NULL Lead `team_id` requirement; NULL-team Leads are unavailable; all-or-nothing transfer/conflict; require a 10-character note for any Enrolled/Lost lead; queue and deliver retryable notifications after commit. Return the shared `bulkOperationId`, updated leads, and notification delivery counts. |

## F02 disbandment handoff

F02/Feature 004 owns team disbandment orchestration. Within the same atomic operation that
retains the team, captures its final workload snapshot, updates staff/request/task/appointment
state, and writes audit, it clears `leads.team_id` for the disbanded team while preserving each
Lead `owner_id`, business data, and history. This is an internal F02 domain transition, not a
Lead owner-assignment operation or a client-callable Lead API. A disbanded team's read-only
historical access is governed by the F02 team/snapshot contract.

NULL-team Leads are not part of any team Lead count or Counselor count before or after disbandment;
F02 captures their organization-level aggregate and caveat as specified in the
[F02 contract](../../004-staff-identity/contracts/team-management.md). Disbandment must not be
enabled until NULL-team quarantine across all team-scoped paths is implemented and tested.

Lead creation and assignment follow the approved Feature 005/DEC-08 rules recorded above. There is no general-purpose team-reassignment API: membership changes do not implicitly move a Lead, and F02 disbandment is the lifecycle operation that clears `team_id`.

## Error behavior

- `400`: invalid fields, missing Lost reason, unsupported stage/date/query.
- `401`: missing/invalid session.
- `403`: role/action or scope denied, without hidden-record details.
- `404`: absent or inaccessible record when non-disclosure policy requires it.
- `409`: duplicate confirmation needed, stale version, concurrent assignment, incompatible lifecycle state.
- `5xx`: operational failure with no partial lead/history/assignment state.

For duplicate continuation, return a single-use confirmation token bound to the authenticated actor, organization, create/edit operation, and normalized contact payload; its expiry is five minutes. If a required audit write fails, roll back the business mutation and return an operational error with no partial state. List/search bounds, scope, filter semantics, ordering, count snapshot, date interpretation, and masking rules are specified above. Lead mutations use an integer `version` and expected-version equality for stale-write conflicts. Unimplemented routes remain target behavior, not a claim of conformance.
