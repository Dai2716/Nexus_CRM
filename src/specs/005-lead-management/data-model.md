# Data Model: Lead Management

This is the target logical model for BE-21–24. Exact SQL columns, constraints, indexes and safe migration are finalized in the authorized task after prerequisite work and migration review. All business rows remain bound to the existing organization.

## Lead

Represents a prospective learner and admissions record.

| Attribute | Meaning and rules |
|---|---|
| id | Stable UUID identity. |
| org_id | Organization boundary; sourced from trusted server identity, never client-writable. |
| team_id | Required team association for every new Lead, independent of owner; same organization; Manager scope key. A retained legacy Lead may remain unresolved (`NULL`) and is quarantined from team-scoped CRM operations; disbandment clears the value. |
| owner_id | Assigned active Counselor, nullable when a Manager creates an ownerless Lead. A Counselor-created lead is assigned to that Counselor. Null owner never removes the required team association or changes Manager team scope; a non-NULL owner does not make a NULL-team Lead accessible. |
| full_name | Required, trimmed, nonblank learner name. |
| phone / phone_normalized | Display contact and normalized valid Vietnamese phone (+84) used for duplicate detection; original display form is preserved. |
| email / email_normalized | Trimmed display contact and case-normalized comparison value. |
| source | Required source: Walk-in, Referral, Facebook, Website, Phone Call, or Other, matching the Lead Management use-case definition. |
| admissions details | Existing approved DOB, interested course, needs/interests fields retained where valid; no unapproved fields or overwrite of legacy values. |
| stage | Current approved pipeline stage, protected from generic edits. Migration must not infer a mapping for legacy status. |
| lost_reason | Required on transitions to Lost and on reopening Lost; not client-editable outside stage action. |
| archived_at / archived_by | Nullable soft-delete metadata. Archived records remain retained and are omitted from default active queries/search. |
| created_by / created_at / updated_at | Trusted actor and timestamps. |
| converted_student_id / converted_at | Legacy conversion linkage retained until BE-25 conversion workflow; no clearing or remapping in this feature. |

### PA5 F03 alignment

`team_id` is the Lead's organization-matched team association and Manager authorization key; it is
independent of `owner_id`, which identifies the responsible Counselor and governs Counselor
ownership access. On creation, the trusted Manager's team supplies `team_id`; a Counselor-created
Lead uses the Counselor's current active team and the Counselor is its owner. A Manager may create
an ownerless Lead, but it still receives the Manager's active team. `owner_id = NULL` is not an
exception to team scope. Manager assignment/handover
may change `owner_id` only to an active Counselor on that Manager's team; it does not implicitly
change `team_id`. A staff membership change does not implicitly move existing Leads. Preserve the
approved team scope for ownerless Leads; the earlier PA3 organization-wide unassigned-Lead rule is
superseded by this PA5 decision. F02/
Feature 004 disbandment clears `team_id` while preserving `owner_id` and Lead history. The
implementation-facing PA3/F03 spec is [Feature 006](../006-pa3-lead-management/); its data model
is the coordination source for this target model. Feature 006 tasks own the Lead team-field
persistence and rollout status; this document records logical behavior, not implementation
completion.

Under the approved 2026-12-13 decision, the seven unresolved legacy Leads retain `team_id = NULL`;
do not delete them, change `owner_id`, or infer their team from owner, creator, or current
membership. Exclude NULL-team Leads from every team-scoped Manager/Counselor operation, including
list/detail/search, duplicate candidates, counts, dashboard/report, AI context, assignment, and
mutation. Full F03 team scope may activate after this quarantine is implemented and tested.
Backfill is optional per Lead and requires direct historical evidence plus row-level approval; it
is not a scope gate. Never assign an unknown Lead to a default team. New Lead creation must require
an active team derived server-side from the authenticated actor's validated scope.

At least one usable learner phone or email is required. There is deliberately no unique constraint on learner phone/email because the approved flow permits a user to confirm a duplicate. Contact normalization and candidate checks do not disclose inaccessible records.

## Lead Stage History Event

Immutable record of a successful stage transition.

| Attribute | Meaning and rules |
|---|---|
| id | Stable UUID and deterministic tie-break key. |
| org_id / lead_id | Organization and parent lead; event reads require parent lead scope. |
| actor_id | Trusted active staff member who performed the transition. |
| from_stage / to_stage | Prior and new business stage; initial stage creation is recorded only if the approved task defines that event. |
| reason | Required for any transition to Lost and Manager reopening Lost → New. |
| occurred_at | Immutable event instant; API output UTC RFC3339. |

The event insert and lead stage update succeed or roll back together. Same-stage requests append no event. History cannot be edited or hard-deleted through public operations.

## Staff and Team References

- Staff identity uses the current authenticated record; client-supplied role/team never controls access.
- Each Manager and Counselor has one active team per DEC-08.
- Assignment validation prevents cross-organization or cross-team targets and does not implicitly move the lead between teams.

## Duplicate Candidate

Derived from active leads in the same organization whose normalized learner phone or email matches. No permanent auto-merge record is created. A matching shared guardian contact emits a warning only and is not considered a learner duplicate. Scope is applied before candidate details are returned; generic confirmation messaging is used when details are not accessible.

## State and Integrity Rules

- Lead scope: Admin remains denied by the current approved Lead Management policy; Manager by non-NULL Lead `team_id` regardless of whether `owner_id` is null; Counselor by own `owner_id` only when Lead `team_id` is non-NULL. Every team-scoped CRM function excludes NULL-team Leads. The earlier PA3 organization-wide ownerless-Lead exception is superseded for F03 by PA5. See Feature 006 F03 for the implementation-facing role and scope contract.
- Archived leads are excluded by default and cannot be transitioned or edited unless a future explicit restore workflow is approved.
- Allowed stage progression: New → Contacted → Consulting → Trial → Enrolled; Consulting → Enrolled may skip Trial; pre-Enrolled → Lost requires a reason; Manager-only Lost → New requires a reason; Enrolled is terminal.
- Existing status values are preserved until a reviewed mapping is approved. No SQL check constraint may make a legacy row invalid before that reviewed conversion is safely complete.
