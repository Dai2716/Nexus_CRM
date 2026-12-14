# Implementation Plan: BE-07–10 staff identity

JavaScript ESM, Express, pg/PostgreSQL 16, bcryptjs, Zod, Node ≥22; existing layout/dependencies.
BE-07 introduces no HTTP interface; BE-08–10 expose the auth contract. [Spec](spec.md), [model](data-model.md), [bootstrap contract](contracts/bootstrap.md).

## Feature 012 policy reconciliation (2026-12-01)

The earlier Feature 004 direction to remove public registration is historical and superseded
only for public staff registration in `src/specs/012-public-staff-registration/`, under approved
PA5 DEC-13 and the 2026-12-01 Counselor addendum in
`docs/management/PAs/PA5/Staff_Registration_Decision.md`. Feature 012 owns public Manager and
Counselor registration; public Admin registration remains prohibited. This does not change the
controlled Admin bootstrap or the BE-08–10 login, session, refresh/logout, password-change,
current-identity, Origin/CSRF, or Admin authorization requirements here.

## Constitution check
Trace FR-001–005 to BE-07/DEC-01/02/08; preserve org boundaries and business rows.
Use immutable additive migration, transactions, parameterized SQL, secret-free CLI messages,
opt-in bootstrap and guarded isolated tests. No conflict; no new controller or tenant management.

## BE-07 design and phases
1. Add regression cases before implementation in `src/backend/tests/integration/staff.test.js`;
   update migration suite version expectations only for the new default migration.
2. US1/US2: `src/backend/src/db/migrations/0002_staff_identity.sql`: normalized email index,
   identity/hash checks, required staff team, same-org composite FK, team active/updated fields;
   `auth_sessions` + refresh session FK/backfill. Keep original migration bytes unchanged.
3. US3: `src/backend/src/db/bootstrap-service.js` + `bootstrap.js`, package script and runbook.
   Guard validates input before DB access, lock and transaction serialize bootstrap/demo seed,
   forbid choosing among organizations or repairing existing staff; bcrypt cost 10.
4. Reuse `seed-service.js` with the shared lock, normalized existing-email detection and refuse
   creating demo in an already populated organization; add inactive counselor fixture.
5. Run Docker unit/integration twice; verify failure rollback, legacy preservation, concurrent
   bootstrap/no password reset, CLI redaction and cleanup. Record evidence in quickstart/worklog.

## BE-07 transitional compatibility (closed by 0003)
Existing controller inserts without session_id remain accepted until BE-08 issuance changes;
preexisting tokens are backfilled one session each. Nullable session_id is an explicit temporary
bridge, not proof of session enforcement. BE-10 must require it once all issuance is migrated.
Existing team FK remains; required staff membership blocks deleting assigned teams.
No down migration; failed 0002 rolls back; valid applied migrations are immutable.

## Extension: BE-08–10 (authorized 2026-10-05)

Keep all BE-07 work; append 0003 for required session linkage/backfill and hashed-IP login limits.
No new dependencies. `auth.service.js` owns transactions for login/rotation/logout/password.
Lock order: user → session → refresh credential, recheck current state under locks. This serializes
refresh/logout/password changes without old-password issuance races. Absolute session expiry 7 days.
JWT HS256/sub/sid + fixed issuer/audience, 15m; middleware verifies shape/signature then current DB
session/account and supplies DB role/team. Invalid tokens deny before SQL; DB errors remain 500.
`auth.security.js` owns pure cookie options, Origin/marker and DB login limiter (10/15m/socket IP).
Body validation precedes DB limiter to keep malformed-input unit tests independent of PostgreSQL.
The instruction to remove the register route/service records the historical Feature 004 policy;
Feature 012 supersedes it for public Manager/Counselor registration and owns those registration
routes/services. Retain DEFAULT_STAGES used by seed. Strict change-password endpoint.
Regression suite `tests/integration/auth.test.js` includes transaction-failure triggers, real cookies
and concurrent HTTP operations; no identity injection. Extend existing helpers with explicit headers.
Spec/plan/tasks review: FR-006–011 → T010–018; Feature 012's registration scope is separate and
does not alter these authentication requirements or grant Admin authority.
Earlier nullable bridge is closed by 0003; the transitional paragraph above describes BE-07 only.

## PA5 F02 planning boundary (clarified 2026-12-12)

The PA5 team-management requirements are specified in [spec.md](spec.md),
[data-model.md](data-model.md), and [team-management contract](contracts/team-management.md).
This is a separate extension to the completed BE-07–10 foundation; no BE task ID is assigned.
It owns Admin-only organization-scoped team administration, immutable system Team IDs, the
confirmed atomic disbandment lifecycle, and the final F02/UC-004 workload snapshot.

### Technical context and structure

**Stack**: Existing JavaScript ESM / Node.js 22+, Express, PostgreSQL 16, React/Vite, `pg`, and
the current transaction-aware `tx`/`appendAudit` helpers. Reuse the existing `/api/teams` router
and staff/team pages; no new runtime dependency or service is proposed.

**Persistence**: Extend the existing `teams` row with the permitted description/lifecycle data as
needed, preserving its generated UUID as the immutable Team ID. Keep disbanded teams and their
staff/history references. Add one `team_disbandment_snapshots` row per team with same-org team
identity, `captured_at`, and JSONB payload (`counselors` metrics plus `teamTotals`). Coordinate
the existing `team_membership_requests` table extension through Feature 012; the terminal
transition records `cancelled`/`team_disbanded` and `decided_at`, with `decided_by = NULL`. The
existing `users_staff_team_required` check requires a team for active Counselors and permits
inactive Counselors with `team_id = NULL`. F02 must atomically deactivate each affected Counselor
and clear `team_id`; do not weaken or replace this invariant. Retain the account and enough
membership/disband history for Feature 012 to verify reapplication eligibility. Active Managers
remain active and attached to the disbanded team for read-only history/snapshot access.

**Roles/interfaces**: Admin owns direct team create/list/edit/disband within the Admin's
organization. Manager reads are restricted to the current authorized team and, after disbandment,
its read-only retained history/snapshot. Manager/Counselor team mutations deny. The system-created
initial Manager team remains the Feature 012 registration exception. F01/UC-005 owns individual
staff membership changes.

### Disbandment transaction design

The Admin confirms an active team. One database transaction locks/revalidates that team and its
pending requests, captures the final workload snapshot immediately before any mutation, marks the
team disbanded, leaves active Managers attached and active for read-only history, sets affected
Counselors inactive and clears their `team_id` while preserving their accounts/membership history,
clears the Lead `team_id` while preserving Lead `owner_id`, closes open tasks, cancels
future appointments with reason `Team disbanded`, cancels pending membership requests per Feature
012, and appends the audit event through the same checked-out client. A failure rolls back the
snapshot and every effect. Transaction-aware helpers in Features 006 and 012 must accept the same
client; no nested independent commit is allowed. A disband/approval race must have one terminal
request outcome.

The snapshot stores per-Counselor and team-total Active Leads, Open Tasks, and Overdue Tasks as
defined by F02/UC-004. Team Active Leads totals use only active Leads whose `team_id` matches the
team, including ownerless Leads; per-Counselor Lead counts also require that team match and use
`owner_id` for the Counselor. Leads with `team_id = NULL` are excluded from every team/Counselor
metric. At capture time also store organization-level `unscopedActiveLeads`, the count of active,
non-archived NULL-team Leads, and `teamMetricsExcludeUnscopedLeads: true`. The UI must clearly
show this aggregate and warn that team metrics exclude those Leads; do not allocate the aggregate
to any team or Counselor. Insert exactly one final snapshot row for each team; later reads return
this row. No time-series collection or replacement snapshot is planned.

### Plan gates and verification guide

- Constitution check: PA5 scope is authorized; Admin/Manager/org boundaries are explicit; every
  disband effect and audit commits atomically; existing PostgreSQL/Express/React stack is reused.
- Dependency order: additive request-state support in Feature 012 and Lead team-association
  persistence in Feature 006 must be available before the F02 disband service depends on them.
  Individual staff moves remain F01/UC-005. Use no BE task ID for this extension.
- Account lifecycle decision is aligned with F01/UC-005: deactivation and `team_id = NULL` are one
  atomic F02 transition, so the existing active-team constraint remains intact. Preserve the prior
  team association in retained F02 membership/disband history for credential-verified reapplication.
- The 2026-12-13 approved legacy decision keeps the seven unresolved Leads unchanged with
  `team_id = NULL`. Do not delete them, change `owner_id`, or infer team from owner, creator, or
  current membership. Full F03 team scope is permitted after all team-scoped CRM paths exclude
  NULL-team Leads and the isolation is tested. T055 is optional per-Lead backfill only after direct
  historical evidence and row-level approval; it is not a release prerequisite. No shared or
  production data cleanup is part of this plan. Validation scenarios are documented in
  [quickstart.md](quickstart.md); this planning pass runs no tests or builds.

### PA5 F02 implementation sequence

1. **Schema and read model**: after the coordinated `0014_lead_team_scope.sql` and
   `0015_team_membership_request_cancellation.sql`, add `0016_f02_team_lifecycle_schema.sql` for
   optional description, unique case-insensitive names across all lifecycle states, final snapshot
   storage. Preflight duplicate names; preserve the generated Team ID and historical references.
   Do not change the active-Counselor team constraint: the disband transaction sets affected
   Counselors inactive before/with clearing their `team_id`. Retain the prior membership association
   in F02 history for Feature 012 reapplication eligibility. Do not infer historical Lead team
   ownership in this feature.
2. **Admin team operations**: implement organization-scoped create/list/detail/edit/disband
   through the existing team API and UI. Generate Team ID server-side, expose it for reference,
   and reject attempts to change it. Enforce case-insensitive unique team names across active and
   disbanded teams if the existing schema does not already do so. Admin is the only role allowed
   to mutate teams; Manager reads remain limited to their own team and retained read-only history.
3. **Atomic disband orchestration**: use one transaction-aware service/client for snapshot,
   team/member/Lead/task/appointment/request effects and audit. Lock and revalidate the team and
   requests; make approval-vs-disband races single-winner. Roll back every effect if any required
   persistence step fails. F03 and Feature 012 must expose transaction-aware collaborators rather
   than commit independently. Do not enable disbandment until NULL-team Lead isolation across all
   team-scoped CRM paths, the snapshot caveat/UI, and their tests are complete.
4. **Read-only history and UI**: render the stable Team ID, active team details, and retained
   disbanded history/snapshot, including `unscopedActiveLeads` and the warning that team metrics
   exclude NULL-team Leads. Do not expose edit/reactivation controls for a disbanded team.
5. **Verification**: follow the PA5 scenarios in [quickstart.md](quickstart.md), including role,
   organization, immutable ID, metric reconciliation, atomic rollback and races. Capture actual
   implementation evidence there only when the work is performed; these scenarios are not results.

The plan is complete at the design level. Generic Spec Kit task decomposition is recorded in
`tasks.md`; implementation remains pending and no BE task ID is assigned.

This plan covers the PA5 F02 extension only. Completed BE-07–10 work remains unchanged and is not
reopened. No migration or source change is created by this plan; the Spec Kit task IDs are not BE
task IDs and do not constitute implementation authorization.
