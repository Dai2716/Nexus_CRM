# Data Model: PA3 Lead Management

Proposed logical design; offline schema/vocabulary review is complete in `attention.md`. No live database row counts are asserted.

## Existing entities

### Lead (`leads`)

The pre-PA5 persisted record includes organization, learner contacts, optional guardian contacts,
source, one interested course, legacy `status`, lost reason, owner, conversion reference/time, and
timestamps; it did not define the PA5 team association. The approved PA5 target adds nullable,
same-organization Lead `team_id` independent from `owner_id`; the field alone does not activate
safe team scope. Implementation must not infer team association from current Counselor ownership.
The create-support migration adds `created_by`, `learning_needs`, `notes`, and an optimistic
`version`. Reuse `leads.status` for canonical lowercase stage slugs (`new`, `contacted`,
`consulting`, `trial`, `enrolled`, `lost`); display title-case labels in the UI. Do not create a
parallel canonical stage column. Backfill `qualified`→`consulting`, `trial_scheduled`→`trial`, and
`converted`→`enrolled`; existing `new`, `contacted`, and `lost` remain unchanged. The offline
schema review covers every status permitted by the baseline constraint; it does not assert live
row counts. Add a lead-course relation for multiple interests. Existing converted leads retain
their student link. Lead-to-Student conversion creates and links the Student without changing the
Lead stage. Class registration creates the registration, updates occupancy, changes the Lead to
`enrolled`, and appends stage history and required audit in one transaction. Enrolled is terminal.

Allowed transitions: New→Contacted or Lost; Contacted→Consulting or Lost; Consulting→Trial, Enrolled, or Lost; Trial→Enrolled or Lost; Lost→New by Managers only. Entering Lost and reopening Lost require a reason. Enrolled has no outgoing transitions.

### Staff (`users`) and Team (`teams`)

Existing organization-scoped identity and role/team membership. Use current active database identity. Assignees must be active and same-organization. Managers may assign Leads within their own team. Managers see only Leads in their authorized team, including Leads whose `owner_id` is null. Admin is not authorized to access Lead Management. Manager-created Leads may remain ownerless but still belong to the Manager's active team; Counselor-created Leads belong to the Counselor's active team and are owned by that Counselor.

## PA5 Lead team association

| Attribute | Meaning and rules |
|---|---|
| `team_id` | Nullable same-organization team association and Manager authorization key, independent of `owner_id`; when set, it references a team in the same organization. A NULL value on a retained legacy Lead means its team is unresolved and the Lead is quarantined from every team-scoped CRM operation. |
| `owner_id` | Counselor responsible for the lead; determines Counselor ownership access only when the Lead also has a non-NULL, authorized `team_id`. Changing the owner does not implicitly change the Lead's `team_id`. |

The earlier PA3 rule that made ownerless Leads organization-wide visible is superseded for F03 by the PA5 decision. Manager scope is always checked against non-NULL Lead `team_id`, regardless of `owner_id`; an `owner_id` filter may only narrow the Manager's team-scoped results. Counselor access requires both a non-NULL `team_id` and the approved own-lead/owner scope. A NULL-team Lead is excluded even if its `owner_id` points to a current Counselor.

New Leads require an active same-organization `team_id` derived server-side from the authenticated
actor's validated team scope. An ownerless Lead still has a `team_id` and stays within that team.
The approved 2026-12-13 decision retains the seven currently unresolved legacy Leads with
`team_id = NULL`; do not delete them, alter `owner_id`, or infer a team from owner, creator, or
current membership. Full F03 team scope is allowed after NULL-team Leads are excluded from every
team-scoped CRM access path and that isolation is tested. T055 backfill is optional and may apply
only to an individual Lead when direct historical evidence is later approved; it is not required
for scope activation. Never assign a default team. F02 clears `team_id` on disbandment while
preserving `owner_id` and Lead history.

For Manager/Counselor CRM operations, NULL-team Leads are excluded from list, detail, search,
duplicate candidate checks, filters/counts, dashboard/report aggregates, AI context, assignment and
all mutations. Duplicate checks must not surface or be affected by those Leads. Cross-feature
queries that derive CRM data from Leads apply the same quarantine before returning data or counts.

On F02 disbandment, clear `leads.team_id` and preserve `owner_id`, Lead records, and history. The F02 transaction and retained-team/snapshot behavior are specified in [Feature 004](../004-staff-identity/contracts/team-management.md); this F03 model owns the Lead field and scope semantics. F02 also deactivates affected Counselors and clears their user `team_id`; Feature 012 owns their request/reapproval flow. F02 must not physically delete the Lead or rewrite its owner.

Creation follows the approved Lead decision in Feature 005/DEC-08: a Manager-created Lead receives
the Manager's current trusted `team_id`; a Counselor-created Lead receives the Counselor's current
team and is owned by that Counselor. Existing same-team assignment changes only `owner_id`, targets
an active same-team Counselor, and transfers approved open work and assignment history; it does
not change `team_id`. Cross-team handover is a distinct lifecycle described below. Staff membership
changes do not implicitly move Leads. F02 disbandment is the approved operation that clears the
association. Never accept client-supplied `team_id` as an authorization override.

### Activity and Audit (`activities`, `audit_logs`)

Existing event concepts. Define audit coverage and transaction boundaries for every lead mutation (create, profile edit, stage, archive, assignment, and related-work transfer) before relying on them; response-finish audit middleware is not atomic with lead mutations.

## Proposed additions (implementation design)

- Add `archived_at` and organization-matched `archived_by` fields, retaining the record/history. Migration `0004_lead_lifecycle_courses.sql` also backfills the six schema-permitted legacy stage values and constrains the canonical stage vocabulary.
- Append-only `lead_stage_history` (`0005_lead_stage_history.sql`): event ID, organization, lead, nullable `from_stage`, `to_stage`, actor, `occurred_at`, optional reason, and request ID. Enforce canonical stages and same-organization lead/actor references; retain events when a lead deletion is attempted, and index by lead/time and actor/time.
- Append-only `lead_assignment_history` (`0006_lead_assignment_history.sql`): event ID, organization, lead, nullable prior owner (for legacy unassigned rows), required new owner, actor, `occurred_at`, optional note, and nullable bulk operation UUID. Enforce same-organization references and a changed owner; index by lead/time, recipient/time, and bulk operation.
- **Cross-team Lead handover request** (`0018_f03_lead_handover.sql`): retain request ID, organization, Lead ID, source/destination team IDs, requesting Manager and note/time, lifecycle (`pending`, `rejected`, or `approved`), deciding Manager/time/note, and selected destination owner on approval. Source/destination teams must be distinct, active, and in the Lead organization; the requesting Manager must be authorized for the source team and deciding Manager for the destination team. A request has one terminal outcome and cannot be reopened. Same-organization foreign keys and a partial unique index permit only one pending request per Lead. Keep this lifecycle separate from `lead_assignment_history`, and write attributable audit/history for request, rejection, and approval.
- `appointments` (`0007_appointments_notification_outbox.sql`): organization-owned lead appointment with required owner, title, scheduled time, and `scheduled`/`completed`/`cancelled` lifecycle. Assignment transfers only scheduled appointments; completed/cancelled history remains unchanged.
- F06/UC-003 extension (`0011_schedule_placement_trial.sql`): add appointment type (`placement_test`/`trial_class`), end time, room, and course reference; leave legacy appointment type unspecified and backfill missing ends by one hour as a compatibility fallback only (historical appointment duration is unknown and this value is not a verified business rule). Add nullable organization-safe `appointment_id` references to existing tasks and activities, with one reminder task and one timeline activity per appointment. A new schedule operation commits appointment, reminder, activity, and audit in one transaction. Conflict participants are the assigned staff owner and the same linked Student (or the lead before conversion); only `scheduled` records conflict. Counselors may choose self or an active same-team Counselor and default to self; Managers must explicitly choose an active same-team Counselor. Reminder `due_at` is the appointment start.
- `notification_outbox` and `notifications` (`0007_appointments_notification_outbox.sql`): assignment intents are inserted in the ownership transaction, then a post-commit worker retries delivery and creates an in-app notification. A unique source-outbox reference makes delivery idempotent; outbox status, attempts, availability, lease, error, and delivered time support retry and operations.
- `lead_duplicate_confirmations` (`0008_lead_create_support.sql`): store only a hash of a cryptographically random, actor/organization/operation/contact-bound confirmation token, with five-minute expiry and single-use consumption inside the create transaction.
- Use organization-consistent references and constraints consistent with existing schema patterns.
- Add `lead_courses(org_id,lead_id,course_id)` so each lead can have multiple interested courses; enforce both lead and course organization references and backfill the existing `interested_course_id`. Keep the legacy column as a compatibility bridge during API rollout.
- Assignment workload is the Counselor's count of active leads in New, Contacted, Consulting, and Trial. Transfer open tasks and appointments, write handover/activity/audit events, and record notification intents in the approved assignment flow; deliver notifications after commit using a retryable outbox. Bulk operations support up to 50 leads and are all-or-nothing. A handover note of at least 10 characters is required when reassigning Enrolled or Lost leads.
- Cross-team handover invariants: while pending, Lead `team_id`/`owner_id` and related task/appointment rows and assignees remain unchanged; Lead stays in source-team scope. Destination Manager receives only a request view containing Lead ID/stage, source/destination team IDs/names, requester ID/name, request note/time; no Lead name/contact or ordinary Lead access. Rejection records decision/audit and leaves Lead and related work unchanged. Approval requires an active Counselor in the destination team and atomically marks request approved, moves Lead `team_id` and `owner_id`, transfers `todo`/`doing` tasks and `scheduled` appointments to that Counselor, and writes history/audit/activity. Done tasks, completed/cancelled appointments, and interaction history remain unchanged. Failure rolls back request, Lead, history/audit, activity, and related-work changes. Lock source/destination team rows first in deterministic team-ID order, then Lead, involved Manager membership rows, selected Counselor membership row, related tasks, related appointments, and request. This matches F02 disbandment's team → Lead → membership → task → appointment → request order. Revalidate team activity, organization, Manager authorization, source association, selected Counselor, and pending status while locked.
- Duplicate confirmation uses a single-use token bound to actor, organization, operation, and normalized contact payload; five minutes is the proposed expiry. Phone normalization uses Vietnamese E.164; email is lowercased and trimmed. Exclude the edited lead from its own duplicate candidates.

## Invariants

- Lead and related events stay within one organization.
- Lead `team_id` (when present) and `owner_id` are independent same-organization relationships; Manager authorization uses team association, Counselor authorization uses owner scope, and F02 disbandment clears only `team_id`.
- Generic edit cannot mutate owner, stage, archive state, creator, or history.
- Every committed lead mutation has its required audit record in the same transaction; successful stage/owner changes also commit their required history together. Audit persistence failure rolls back the business mutation and required history. Failed/stale/denied operations leave no partial state.
- Archived leads are excluded from active views/search but participate in duplicate checks. No restore flow or specialized history view is in scope.
- Preserve legacy status values and student conversion links during migration to canonical stages; review row counts and exceptional values before applying mappings.
