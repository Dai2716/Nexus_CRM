# PA5 F02 Team Management Contract

**Status**: Approved functional contract; implementation plan is recorded, while task decomposition
and implementation are pending. This document
does not assign a BE task ID or claim that the workflows are implemented.

## Roles and scope

- Only an authenticated Administrator may directly create, edit, or disband teams. The system
  may initialize a Manager's first team as part of Feature 012's atomic public registration
  flow; that is not a Manager team-administration permission. Administrator team-list reads are
  restricted to that Administrator's organization.
- An authenticated Manager may read only the Manager's currently authorized team and, after
  disbandment, its retained history and final snapshot in read-only mode. Manager/Counselor team
  creation, editing, and disbandment are denied.
- A Team ID is the system-generated stable team identifier. It is immutable and is not a secret,
  join code, membership grant, or authorization token.
- Team name is required, trimmed, 2–100 characters, and case-insensitively unique across active
  and disbanded teams. Description is optional and limited to 500 characters. No join code is
  used to identify a team for membership requests.
- Individual staff membership changes remain in F01/UC-005. A disbanded team is retained and
  cannot be edited or reactivated.

## Confirmed disbandment

Disbandment is one confirmed atomic lifecycle operation. Immediately before applying effects, it
captures the final F02/UC-004 snapshot: per-Counselor and team-total Active Leads, Open Tasks, and
Overdue Tasks. The snapshot reflects the pre-processing state and is not a selectable time series.

Persist exactly one row per team in a dedicated `team_disbandment_snapshots` table with
organization/team identity, `captured_at`, and a JSONB payload containing Counselor metric rows,
team totals, the organization-level `unscopedActiveLeads` aggregate, and a warning flag.
Team Active Leads totals include only active Leads with that `team_id`, including ownerless Leads;
per-Counselor counts use `owner_id` only among Leads whose `team_id` matches the snapshot team.
Leads with `team_id = NULL` are excluded from every team and Counselor metric and are never
allocated to a team or Counselor. At capture time, `unscopedActiveLeads` counts active,
non-archived Leads in the organization whose `team_id` is NULL. Set
`teamMetricsExcludeUnscopedLeads: true`; the UI must display the count and a clear warning that
team metrics exclude these Leads. Enforce one snapshot for each team; do not create a time series
or replace the final snapshot with later values.

The approved 2026-12-13 decision retains the seven currently unresolved Leads with `team_id = NULL`.
Do not delete them or change their `owner_id`; never assign a team from owner, creator, or current
membership. Full F03 team scope may be enabled only after all team-scoped CRM paths quarantine
NULL-team Leads and that isolation is tested. T055 is optional per-Lead historical backfill after
direct evidence and row-level approval; it is not required for team-scope activation.

```json
{
  "counselors": [
    { "counselorId": "<uuid>", "activeLeads": 0, "openTasks": 0, "overdueTasks": 0 }
  ],
  "teamTotals": { "activeLeads": 0, "openTasks": 0, "overdueTasks": 0 },
  "unscopedActiveLeads": 0,
  "teamMetricsExcludeUnscopedLeads": true
}
```

The snapshot row is inserted before any disbandment mutation and in the same transaction as the
team state, associations, work/request effects, and audit event. If any write fails, the snapshot
and all other effects roll back together.

The same transaction must retain and mark the team disbanded, retain its history, set affected
Counselors to `is_active = false` and `team_id = NULL` while retaining their accounts and
membership history, keep active Managers active and attached for read-only historical
access, clear each associated Lead's `team_id` without changing its `owner_id`, close open tasks,
cancel future appointments with reason `Team disbanded`, cancel pending membership requests, and
write the audit event. A failure in any effect rolls the entire operation back.

Disbandment must not be exposed until NULL-team Lead isolation is implemented and tested across
team-scoped CRM access, duplicate checks, counts/reports, AI context, assignment, and mutation, and
the snapshot/UI warning above is implemented and tested. The disband transaction computes the
organization aggregate and snapshot caveat in the same read-consistent transaction as the team
metrics; it does not backfill or reassign unresolved Leads.

The existing `users_staff_team_required` constraint requires active Counselors to have a team and
allows inactive Counselors with `team_id = NULL`. F02 must deactivate affected Counselors in the
same transaction that clears their team. Do not weaken this constraint. Retained membership/
disband history, including the stable Counselor user IDs in the final snapshot roster, must let
Feature 012 identify the existing account as eligible to request another active team; the account
stays inactive/teamless until that team's Manager approves.

For pending Counselor requests, F02 triggers the cancellation in its transaction. Feature 012
owns the request terminal state `cancelled`, reason `team_disbanded`, inactive/teamless account
invariant, and credential-verified reapplication to an active team. A request approval/rejection
racing with disbandment has one terminal winner; the disband transaction cannot activate or attach
a Counselor whose request was cancelled.

For Lead team association and authorization semantics, see [F03 Feature 006](../../006-pa3-lead-management/).
For registration request-state semantics, see [Feature 012](../../012-public-staff-registration/).

## Planning boundary

This contract records approved functional and storage decisions. The coordinated migration
sequence and implementation task breakdown are recorded in [plan.md](plan.md) and [tasks.md](tasks.md);
implementation remains pending and no BE task ID is assigned.
