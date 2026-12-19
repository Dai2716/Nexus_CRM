# Research: Public Staff Registration and Team Initialization

## Decision 1 — Use the PA5 assignment as the scope and ownership source

**Decision**: This feature covers the public registration portion of F01/UC-001 and its initial team setup dependency in F02. Per the task owner's explicit direction, use the supplied [PA5 task distribution](/Users/duytai/Documents/ChatGPT/Nexus_CRM/PA5_Task_Distribution.md) as the scope/owner source and disregard the missing requirements index for this feature plan. The distribution assigns F01–F03 to Le Duy Tai, with Tran Ngoc Truc Ly reviewing F01–F02. No backend task code is assigned, and none is inferred.

**Evidence**: The supplied `PA5_Task_Distribution.md`, G1 assignment table and stated scope; explicit task-owner direction to use it and ignore the missing requirements index for scope/owner. The repository has no approved BE mapping for this feature, so the BE ID remains unset.

## Decision 2 — Preserve DEC-13 except for its clarified Counselor flow

**Decision**: Public registration offers Manager and Counselor only. A Manager account activates immediately and receives a newly created team. A Counselor enters a Team ID and submits a membership request; the account stays inactive and cannot sign in or access CRM until an active Manager in that team approves it. Approval activates the account, assigns the team, and requires a manual sign-in. A Counselor may withdraw; an unresolved request expires after seven days. After rejection, withdrawal, or expiry, the same account may submit a new request after its credentials are verified.

DEC-13 remains the PA5 decision record. The newer Team ID request flow and delayed Counselor activation supersede only DEC-13's earlier Counselor join-code and immediate-activation details. DEC-13's other decisions remain in force.

## Decision 3 — Store requested membership separately until approval

**Decision**: A pending Counselor has `users.team_id = NULL`; `requested_team_id` is stored on a separate membership request. Approval atomically assigns that team and activates the account. Preserve terminal request history and allow one pending request per account.

**Evidence / implementation**: `0002_staff_identity.sql` originally imposed `users_staff_team_required` (`role = 'admin' OR team_id IS NOT NULL`) and a same-organization composite team FK. Migration `0013_public_staff_registration.sql` revises that CHECK to permit inactive Counselors without a team while retaining the same-organization constraint. The auth service creates and transitions accounts and requests transactionally. Login rejects inactive users before session creation, and `middleware/auth.js` filters on `u.is_active`.

**Alternatives considered**: Assign `team_id` at request time; rejected because the selected policy keeps team membership unassigned until approval. Create the user only after approval; rejected by the selected B option because the pending account must exist first. Keep the existing CHECK unchanged; impossible for the selected pending state.

**Schema consequence / implementation**: The additive migration revises the CHECK while preserving `users_team_same_org` and requiring teams for Managers and active Counselors. Migration 0002 remains unchanged. A CHECK cannot inspect request-table rows, so the database does not require a request row for every inactive, teamless Counselor; the registration service maintains account/request consistency for the public flow.

## Decision 4 — Reuse credentials for withdrawal and reapplication

**Decision**: Since a pending Counselor cannot create an authenticated session, public withdrawal and reapplication verify the existing account's email/password before changing request state. A reapplication after an eligible terminal request or F02 deactivation creates a new request for the submitted active Team ID against the same inactive account. For a former active member, retained F02 history proves eligibility; approval by the target team's Manager is the only transition back to active membership. A pending request blocks another concurrent request.

**Rationale**: This follows the user's approved reapplication choice A and avoids a second account conflicting with global normalized-email uniqueness. It keeps unauthenticated requests tied to proof of account credentials.

## Decision 5 — Integrate with current auth and data boundaries

**Decision**: Use the existing public auth router and conventions: strict schemas, server-resolved organization, normalized email, current password policy, exact configured Origin and CSRF marker on cookie/state-changing browser requests, `Cache-Control: no-store`, and a bounded registration rate limit keyed from the socket IP. Use transactions and parameterized SQL. Do not issue a session to a pending Counselor; after approval, the Counselor signs in manually.

**Evidence / implementation**: `auth.routes.js`, `auth.security.js`, `auth.service.js`, and `middleware/auth.js`. The auth router now includes registration and request-management endpoints; their security conventions and service behavior are implemented for the feature scope.

## Decision 6 — Reconcile the historical feature-004 conflict and old 404 test

**Decision / implementation**: DEC-13 and the clarified Feature 012 behavior govern PA5 implementation. T013 updated Feature 004's spec, plan, and auth contract to identify the old no-registration/404 policy as historical and superseded for Feature 012, while preserving unrelated authentication requirements. The obsolete 404 test assertion was replaced with registration integration coverage. The original DEC-13 text and dated Counselor addendum remain intact.

**Evidence**: `src/specs/004-staff-identity/spec.md`, `plan.md`, and `contracts/auth.md`; `src/backend/tests/integration/auth.test.js`; `docs/management/PAs/PA5/Staff_Registration_Decision.md`.

## Validation record

The backend Docker harness passed unit tests and both integration-test runs (73 passed, 0 failed), and the frontend lockfile install and Vite build passed. Detailed historical attempts and the latest evidence are in [quickstart.md](quickstart.md). These results establish the recorded validation status; they do not assert owner acceptance.

## Decision 7 — F02 cancellation of a pending membership request

**Decision**: F02 owns the trigger and includes cancellation in the atomic team-disbandment
transaction. Feature 012 owns the request state contract. Keep the request in the existing
`team_membership_requests` table, transition it to terminal `cancelled`, set reason
`team_disbanded`, record the terminal time in existing `decided_at`, and leave `decided_by` null
for a system-triggered cancellation. Keep the Counselor inactive and teamless. The Counselor may
submit a new credential-verified request for an active Team ID using the existing account.

**Rationale**: Retaining the request row preserves audit/history and the existing one-pending
request invariant. A single terminal status makes approval/disband races deterministic; a null
decision actor distinguishes automated lifecycle cancellation from Manager approval/rejection.

**Alternatives considered**: Delete the pending request; rejected because it erases membership
history. Create a new cancellation table; rejected because the existing request entity already
owns terminal outcomes. Store the Admin as `decided_by`; rejected by the selected A decision for
system-triggered cancellation. Reuse `decided_at` rather than add another terminal timestamp.

**Implementation boundary**: The current migration/status constraint does not yet support this
outcome. A future additive schema/service change is required; this Plan records that work but does
not change code or run migrations.

## Decision 8 — F02 deactivates active Counselors on team disbandment

**Decision**: F02 changes each active Counselor in the disbanded team to `is_active = false` and
`team_id = NULL` in the disbandment transaction. Keep the account and membership/disband history.
Do not permit an active Counselor without a team or weaken `users_staff_team_required`. A former
member can verify the existing account credentials and request an active team; the same account
stays inactive/teamless until an active Manager of the requested team approves. The final F02
snapshot roster identifies affected Counselor user IDs so Feature 012 can verify reapplication
eligibility. Managers remain active and attached to the disbanded team for read-only history and
snapshot access.

**Rationale**: This preserves account and team history while honoring the invariant that active
Counselors belong to a team. Separating member deactivation from the cancellation of a pending
request handles both active members and pending applicants without creating duplicate accounts.
