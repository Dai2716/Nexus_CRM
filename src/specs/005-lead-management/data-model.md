# Data Model: Lead Management

This is the target logical model for BE-21–24. Exact SQL columns, constraints, indexes and safe migration are finalized in the authorized task after prerequisite work and migration review. All business rows remain bound to the existing organization.

## Lead

Represents a prospective learner and admissions record.

| Attribute | Meaning and rules |
|---|---|
| id | Stable UUID identity. |
| org_id | Organization boundary; sourced from trusted server identity, never client-writable. |
| team_id | Owning team, independent of owner; same organization; Manager scope key. |
| owner_id | Assigned active Counselor, nullable only if the approved Manager flow allows an unassigned lead. A Counselor-created lead is assigned to that Counselor. |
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

- Lead scope: Admin organization-wide; Manager by `team_id`; Counselor by own `owner_id`. The current approved user-facing feature primarily covers Manager and Counselor.
- Archived leads are excluded by default and cannot be transitioned or edited unless a future explicit restore workflow is approved.
- Allowed stage progression: New → Contacted → Consulting → Trial → Enrolled; Consulting → Enrolled may skip Trial; pre-Enrolled → Lost requires a reason; Manager-only Lost → New requires a reason; Enrolled is terminal.
- Existing status values are preserved until a reviewed mapping is approved. No SQL check constraint may make a legacy row invalid before that reviewed conversion is safely complete.
