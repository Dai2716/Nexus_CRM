# Implementation Plan: Public Staff Registration and Team Initialization

**Branch**: `012-public-staff-registration` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Existing feature specification, PA5 task distribution, approved decision DEC-13, and the 2026-12-01 Counselor addendum in [Staff Registration Decision](../../../docs/management/PAs/PA5/Staff_Registration_Decision.md).

**Implementation status**: Implemented for the scope in `tasks.md`. Backend unit tests, both integration-test runs, and the frontend build passed; see [quickstart.md](quickstart.md). This status records implementation and validation evidence, not owner acceptance.

## Scope, owner, and dependencies

- **Owner**: Le Duy Tai, per PA5 task distribution G1 assignment for F01–F03. **Reviewer**: Tran Ngoc Truc Ly for F01–F02.
- **Feature scope**: F01/UC-001 public Manager/Counselor registration and the initial team creation needed to register a Manager, plus the Counselor membership-request lifecycle. It does not own general team administration or disbandment. Administrator remains the system-level team administrator under [Feature 004 F02](../004-staff-identity/).
- **Dependency**: the organization/team model and staff identity from feature 004; Manager registration creates an initial team, and an active Manager in the requested team approves/rejects a Counselor request. [Feature 006 F03](../006-pa3-lead-management/) owns Lead team association and Lead scope. Feature 011 team data isolation remains a separate authorization dependency.
- **Cross-feature coordination**: the historical feature-004 no-registration requirements and old 404 test were reconciled for Feature 012 in T013. F02 owns triggering cancellation of pending requests during atomic disbandment; Feature 012 owns the request terminal status/reason and reapplication rule. This disbandment handoff is specified but not implemented by the completed task list; see [registration API contract](contracts/registration-api.md).
- **BE task mapping**: no BE ID is assigned by the PA5 task distribution, and this plan does not invent one. The task owner explicitly directed that the missing requirements index be ignored and that the PA5 task distribution be used as the scope/owner source. This missing index does not block this plan. Any BE ID remains unset until an authorized source assigns one.

## Summary

Add public registration for Manager and Counselor accounts. A Manager becomes active immediately and receives a new team in the same transaction. A Counselor submits a Team ID and receives an inactive account plus a pending request. The request stores the requested team separately while `users.team_id` remains null. An active Manager in that team can approve or reject; approval atomically attaches the team and activates the Counselor. The Counselor signs in manually. A pending Counselor cannot log in or access CRM. The Counselor can withdraw; a request expires after seven days. After rejection, withdrawal, or expiry, the same inactive account can submit a new request after credential verification. When F02 disbands a team, it sets its active Counselors inactive with `team_id = NULL`, preserving their accounts/history; they may credential-verify a new request to an active team but stay inactive until that team's Manager approves. The approved F02 disband-cancellation outcome is separately documented below and remains unimplemented.

DEC-13 remains the PA5 decision record. The clarified Team ID workflow replaces only DEC-13's prior Counselor join-code and immediate-activation behavior. Other DEC-13 decisions remain in force.

The request cancellation outcome for F02 team disbandment is a cross-feature contract only; the
current migration and completed tasks do not implement it. It reuses the existing request table,
stores `cancelled`/`team_disbanded`, uses `decided_at` for the cancellation time, and sets
`decided_by = NULL` for system-triggered cancellation. See [request data model](data-model.md)
and [registration API contract](contracts/registration-api.md).

## PA5 request-cancellation implementation plan

This is a planned extension to the completed registration scope. It does not revise the historical
T001–T014 results or claim that F02-triggered cancellation currently works.

1. **Additive schema support**: add migration `0015_team_membership_request_cancellation.sql`
   after the planned F03 team-reference migration `0014_lead_team_scope.sql`. Extend the status
   CHECK for terminal `cancelled` and add a cancellation-reason field that permits
   `team_disbanded`. Reuse `decided_at` for cancellation
   time and leave `decided_by` null for a system-triggered transition. Do not edit migration 0013
   or any previously applied migration.
2. **Domain transition**: add a transaction-aware Feature 012 operation that marks every pending
   request for a disbanding team `cancelled` with reason `team_disbanded`, records `decided_at`,
   and preserves `decided_by = NULL`. The operation accepts Feature 004's checked-out transaction
   client and never starts or commits a nested transaction. Align lock order with approval and
   F02 disbandment so team/request races have one winner without a lock cycle.
3. **Terminal state and reapplication**: keep the inactive Counselor and request history. Permit
   a credential-verified new request for an active Team ID after cancellation; the cancelled
   request remains terminal and is not reused or overwritten. A race with approval must have one
   terminal outcome under the shared transaction/locking strategy.
4. **Credential-verified request status**: add the read-only
   `POST /api/auth/registration/counselor-requests/status` contract so a Counselor can retrieve
   only the latest status for their own account. Require email/password, Origin/CSRF checks, the
   existing bounded public IP rate limit, and `Cache-Control: no-store`; return the same generic
   `401` for invalid credentials and nonexistent/non-Counselor accounts. Return only `status`,
   plus `cancellationReason` for `cancelled`; issue no session/cookie and perform no write. The UI
   uses `cancelled`/`team_disbanded` to explain the terminal outcome and offer the existing
   reapplication flow. This is a status lookup, not a public cancellation endpoint.
5. **Cross-feature verification**: Feature 004 owns the disband trigger and atomic transaction;
   Feature 012 owns request states, reason, timestamp, actor semantics, and reapplication. Use the
   non-executed scenarios in [quickstart.md](quickstart.md) to verify both sides after authorized
   implementation. The status API and integration coverage are assigned to T022/T023; T020 UI
   depends on that API.

Plan is complete for this handoff. The additive migration/service work remains pending and is
decomposed in `tasks.md`; no BE ID is assigned.

## Technical context

**Language/Version**: JavaScript ESM, Node.js >=22

**Primary Dependencies**: Express 4, Zod, node-postgres (`pg`), bcryptjs, React 18, Vite; Node built-in `crypto`

**Storage**: PostgreSQL 16. Existing `organizations`, `teams`, `users`, `auth_sessions`, and `refresh_tokens`; additive `team_membership_requests` table and revised staff-team CHECK are implemented in migration `0013_public_staff_registration.sql`.

**Auth flow**: Current `auth.routes.js` exposes registration, team lookup, Manager queue/decision, Counselor withdrawal, and reapplication. T022/T023 add the credential-verified latest-request status endpoint for the UI. `auth.service.js` performs account/request operations. Existing session and authentication middleware require active users and current sessions, so pending Counselors cannot sign in or access CRM.

**Testing**: Existing Node test runner and guarded PostgreSQL integration setup. Migration, auth, and staff permission integration coverage is in place. The disposable Docker harness and frontend build passed; see [quickstart.md](quickstart.md).

**Target Platform**: Existing React/Vite client, Express API, PostgreSQL application.

**Constraints**: Single organization; resolve it server-side. Manager/Counselor active accounts must have one same-organization team. Pending/terminal unsuccessful Counselor accounts and Counselors displaced by F02 remain inactive and teamless until approval into an active team. No public Administrator role. Public state-changing requests follow existing Origin/CSRF and no-store conventions. Registration/request transitions are atomic; F02 owns the wider disbandment transaction. No applied migration is edited.

## Constitution check

### Pre-design gate

- **PASS** — Retains the existing JavaScript, Express, PostgreSQL, validation, password-hash, and session stack.
- **PASS** — DEC-13 is retained and its limited Counselor-flow supersession is explicit.
- **RESOLVED IN IMPLEMENTATION** — Feature 004's historical no-public-registration wording and old 404 test expectation were reconciled for Feature 012 under T013. The original DEC-13 and its Counselor addendum remain the decision record; unrelated Feature 004 auth requirements remain in force.
- **RESOLVED IN IMPLEMENTATION** — migration `0013_public_staff_registration.sql` revises `users_staff_team_required` and adds the membership-request table while preserving `users_team_same_org` and migrations `0001`–`0012`.
- **PA5 SCOPE/OWNER SOURCE** — Per task-owner direction, use the supplied `PA5_Task_Distribution.md` as the scope and owner source and disregard the missing requirements index for this feature plan. No BE ID is assigned; do not infer one.

### Post-design gate

- Existing normalized email uniqueness, organization boundary, team FK, password policy, and active-session checks are reused.
- New request history stores `requested_team_id` until approval; it does not grant access or set account team membership early.
- The selected reapplication rule reuses the inactive user after email/password verification and prevents duplicate user creation.
- The planned status lookup verifies email/password, returns only the latest request state and cancellation reason when applicable, and uses the public-auth security controls without creating a session or changing data.
- The approved F02 handoff adds `cancelled`/`team_disbanded` as a target request outcome and permits credential-verified reapplication. This plan records the additive schema/service path; the current schema/task list do not implement it, and applied migrations remain unchanged.
- The missing requirements index did not block the feature, per task-owner direction. No BE task ID was assigned or inferred. Feature-004 documentation and the old 404 assertion were reconciled in T013; the approved business decisions remain unchanged.

## Implemented behavior and design

1. Exposes active team IDs and names for the single organization and revalidates a submitted Team ID during request creation.
2. Supports public Manager registration with strict input, server-resolved organization, and atomic creation of the team and active Manager. The response is allowlisted, and the Manager signs in manually.
3. Supports public Counselor registration by creating an inactive Counselor with `team_id = NULL` and a pending membership request containing `requested_team_id`, `created_at`, and `expires_at = created_at + 7 days`. No session is issued.
4. Protects approve/reject with the current authenticated identity. Only an active Manager in the requested team may act. Approval sets `users.team_id`, `users.is_active`, and request outcome atomically; rejection leaves the user inactive and teamless.
5. Supports credential-verified withdrawal and reapplication for the inactive Counselor. Withdrawal applies only to a pending request. Reapplication after rejected/withdrawn/expired/cancelled status, or after F02 deactivates a former active member, creates a new request for the same user. For an F02-disbanded member, retained F02 membership/disband history proves eligibility. One pending request per user is enforced while terminal history is retained. The account stays inactive/teamless until approval by a Manager in the requested active team.
6. Materializes expiry lazily during request reads and decisions after seven days; expired requests cannot be approved.
7. Enforces strict schemas, normalized email, current password bounds, configured Origin/CSRF checks for browser mutations, no-store, parameterized SQL, transaction boundaries, and bounded IP-based rate limiting. Credential material is never returned.
8. Provides role-specific registration and pending-status UI, Manager request review UI, and safe states for invalid/expired/terminal requests. The Counselor status page does not imply CRM access.

## Conflict register

| ID | Existing artifact | Existing statement | Approved PA5 behavior | Treatment |
|---|---|---|---|---|
| CF-01 | `src/specs/004-staff-identity/spec.md` registration scenarios/FR-007; `004/plan.md`; `004/contracts/auth.md` | Historical policy removed public registration and the route. | Feature 012 adds public Manager/Counselor registration under DEC-13 and current clarification. | Reconciled in T013: the historical policy is superseded for Feature 012; unrelated Feature 004 auth requirements remain. |
| CF-02 | `src/backend/tests/integration/auth.test.js` former `POST /auth/register` 404 assertion | Historical test expected registration to return 404. | Feature 012 provides public registration. | Replaced with registration and request-flow integration coverage; login/session/CSRF regression coverage remains. |
| CF-03 | `0002_staff_identity.sql` original constraint | Every non-admin user required `team_id`, regardless of active state. | Pending Counselor account exists with null team until approval. | Resolved by additive migration `0013_public_staff_registration.sql`; migration `0002` and migrations `0001`–`0012` remain unchanged. |
| CF-04 | `docs/management/PAs/PA5/Staff_Registration_Decision.md` DEC-13 | Earlier Counselor flow used join code and immediate activation. | Team ID request, inactive pending account, approval before activation. | Implemented as specified; DEC-13 remains intact and its dated addendum records the Counselor clarification. |
| CF-05 | F02 team disbandment, Counselor accounts and `team_membership_requests` | Registration implementation has no disband-cancellation status/reason or reapplication path for a former active team member. | F02 sets affected Counselors inactive with null `team_id` while preserving account/history; it also cancels pending requests as `cancelled`/`team_disbanded`. Eligible Counselors may credential-verify a new request to an active team and stay inactive until that team's Manager approves. | Recorded as a cross-feature contract and planned here: F02/Feature 004 owns atomic member deactivation, history and pending-request trigger; Feature 012 owns request state, reapplication and approval. Schema/service implementation remains pending. |

## Implemented project structure

```text
src/backend/src/modules/auth/
  auth.routes.js                 # public registration, request and decision endpoints
  auth.service.js                # transactions and credential verification
  auth.security.js               # existing Origin/CSRF and rate-limit conventions
src/backend/src/db/migrations/
  0013_public_staff_registration.sql # request table and revised users team CHECK
src/backend/tests/integration/
  auth.test.js                   # registration/auth behavior after conflict reconciliation
src/frontend/src/pages/
  Login.jsx                      # registration entry link
  Register.jsx                   # Manager and Counselor registration flows
  TeamRequests.jsx               # Manager team-scoped review queue
```

The registration migration is version `0013`, following the existing F05 migration `0012_course_catalog_intakes.sql`. Migrations `0001`–`0012` remain unchanged. No backend task ID is assigned because the PA5 task distribution did not provide one. The missing requirements index was disregarded for scope/owner as directed.

## Handoff

The implementation and validation for the completed task-list scope are F01/UC-001 public registration, initial Manager team creation, and Counselor request/approval actions. General F02 team administration/disbandment and F03 Lead team modeling/scope remain in their respective feature specs. The F02-triggered request cancellation contract is specified here but is not implemented by the completed tasks or current migration. The PA5 task distribution remains the scope/owner source; no BE ID is assigned or invented. T013 reconciled the historical Feature 004 policy and old 404 expectation. T014 validation results are recorded in [quickstart.md](quickstart.md). This handoff does not claim owner acceptance.
