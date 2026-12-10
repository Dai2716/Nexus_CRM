# Implementation Plan: Public Staff Registration and Team Initialization

**Branch**: `012-public-staff-registration` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Existing feature specification, PA5 task distribution, approved decision DEC-13, and the 2026-12-01 Counselor addendum in [Staff Registration Decision](../../../docs/management/PAs/PA5/Staff_Registration_Decision.md).

**Implementation status**: Implemented for the scope in `tasks.md`. Backend unit tests, both integration-test runs, and the frontend build passed; see [quickstart.md](quickstart.md). This status records implementation and validation evidence, not owner acceptance.

## Scope, owner, and dependencies

- **Owner**: Le Duy Tai, per PA5 task distribution G1 assignment for F01–F03. **Reviewer**: Tran Ngoc Truc Ly for F01–F02.
- **Feature scope**: F01/UC-001 public staff registration and the initial team setup required by F02. Publicly selectable roles are Manager and Counselor. Administrator remains the system-level staff/team administrator.
- **Dependency**: the organization/team model and staff identity from feature 004; Manager registration creates a team, Counselor approval assigns an existing team. F03 authorization must continue to deny access to inactive accounts and enforce current team scope after activation.
- **Cross-feature coordination**: the historical feature-004 no-registration requirements and old 404 test were reconciled for Feature 012 in T013. Team data isolation in feature 011 remains a separate authorization dependency.
- **BE task mapping**: no BE ID is assigned by the PA5 task distribution, and this plan does not invent one. The task owner explicitly directed that the missing requirements index be ignored and that the PA5 task distribution be used as the scope/owner source. This missing index does not block this plan. Any BE ID remains unset until an authorized source assigns one.

## Summary

Add public registration for Manager and Counselor accounts. A Manager becomes active immediately and receives a new team in the same transaction. A Counselor submits a Team ID and receives an inactive account plus a pending request. The request stores the requested team separately while `users.team_id` remains null. An active Manager in that team can approve or reject; approval atomically attaches the team and activates the Counselor. The Counselor signs in manually. A pending Counselor cannot log in or access CRM. The Counselor can withdraw; a request expires after seven days. After rejection, withdrawal, or expiry, the same inactive account can submit a new request after credential verification.

DEC-13 remains the PA5 decision record. The clarified Team ID workflow replaces only DEC-13's prior Counselor join-code and immediate-activation behavior. Other DEC-13 decisions remain in force.

## Technical context

**Language/Version**: JavaScript ESM, Node.js >=22

**Primary Dependencies**: Express 4, Zod, node-postgres (`pg`), bcryptjs, React 18, Vite; Node built-in `crypto`

**Storage**: PostgreSQL 16. Existing `organizations`, `teams`, `users`, `auth_sessions`, and `refresh_tokens`; additive `team_membership_requests` table and revised staff-team CHECK are implemented in migration `0012_public_staff_registration.sql`.

**Auth flow**: `auth.routes.js` exposes the registration, team lookup, Manager queue/decision, Counselor withdrawal, and reapplication endpoints. `auth.service.js` performs the account/request transactions. Existing session and authentication middleware require active users and current sessions, so pending Counselors cannot sign in or access CRM.

**Testing**: Existing Node test runner and guarded PostgreSQL integration setup. Migration, auth, and staff permission integration coverage is in place. The disposable Docker harness and frontend build passed; see [quickstart.md](quickstart.md).

**Target Platform**: Existing React/Vite client, Express API, PostgreSQL application.

**Constraints**: Single organization; resolve it server-side. Manager/Counselor active accounts must have one same-organization team. Pending/terminal unsuccessful Counselor accounts remain inactive and teamless. No public Administrator role. Public state-changing requests follow existing Origin/CSRF and no-store conventions. Account/team/request transitions are atomic. No applied migration is edited.

## Constitution check

### Pre-design gate

- **PASS** — Retains the existing JavaScript, Express, PostgreSQL, validation, password-hash, and session stack.
- **PASS** — DEC-13 is retained and its limited Counselor-flow supersession is explicit.
- **RESOLVED IN IMPLEMENTATION** — Feature 004's historical no-public-registration wording and old 404 test expectation were reconciled for Feature 012 under T013. The original DEC-13 and its Counselor addendum remain the decision record; unrelated Feature 004 auth requirements remain in force.
- **RESOLVED IN IMPLEMENTATION** — migration `0012_public_staff_registration.sql` revises `users_staff_team_required` and adds the membership-request table while preserving `users_team_same_org` and migrations `0001`–`0011`.
- **PA5 SCOPE/OWNER SOURCE** — Per task-owner direction, use the supplied `PA5_Task_Distribution.md` as the scope and owner source and disregard the missing requirements index for this feature plan. No BE ID is assigned; do not infer one.

### Post-design gate

- Existing normalized email uniqueness, organization boundary, team FK, password policy, and active-session checks are reused.
- New request history stores `requested_team_id` until approval; it does not grant access or set account team membership early.
- The selected reapplication rule reuses the inactive user after email/password verification and prevents duplicate user creation.
- The missing requirements index did not block the feature, per task-owner direction. No BE task ID was assigned or inferred. Feature-004 documentation and the old 404 assertion were reconciled in T013; the approved business decisions remain unchanged.

## Implemented behavior and design

1. Exposes active team IDs and names for the single organization and revalidates a submitted Team ID during request creation.
2. Supports public Manager registration with strict input, server-resolved organization, and atomic creation of the team and active Manager. The response is allowlisted, and the Manager signs in manually.
3. Supports public Counselor registration by creating an inactive Counselor with `team_id = NULL` and a pending membership request containing `requested_team_id`, `created_at`, and `expires_at = created_at + 7 days`. No session is issued.
4. Protects approve/reject with the current authenticated identity. Only an active Manager in the requested team may act. Approval sets `users.team_id`, `users.is_active`, and request outcome atomically; rejection leaves the user inactive and teamless.
5. Supports credential-verified withdrawal and reapplication for the inactive Counselor. Withdrawal applies only to a pending request. Reapplication applies only after rejected/withdrawn/expired status and creates a new request for the same user. One pending request per user is enforced while terminal history is retained.
6. Materializes expiry lazily during request reads and decisions after seven days; expired requests cannot be approved.
7. Enforces strict schemas, normalized email, current password bounds, configured Origin/CSRF checks for browser mutations, no-store, parameterized SQL, transaction boundaries, and bounded IP-based rate limiting. Credential material is never returned.
8. Provides role-specific registration and pending-status UI, Manager request review UI, and safe states for invalid/expired/terminal requests. The Counselor status page does not imply CRM access.

## Conflict register

| ID | Existing artifact | Existing statement | Approved PA5 behavior | Treatment |
|---|---|---|---|---|
| CF-01 | `src/specs/004-staff-identity/spec.md` registration scenarios/FR-007; `004/plan.md`; `004/contracts/auth.md` | Historical policy removed public registration and the route. | Feature 012 adds public Manager/Counselor registration under DEC-13 and current clarification. | Reconciled in T013: the historical policy is superseded for Feature 012; unrelated Feature 004 auth requirements remain. |
| CF-02 | `src/backend/tests/integration/auth.test.js` former `POST /auth/register` 404 assertion | Historical test expected registration to return 404. | Feature 012 provides public registration. | Replaced with registration and request-flow integration coverage; login/session/CSRF regression coverage remains. |
| CF-03 | `0002_staff_identity.sql` original constraint | Every non-admin user required `team_id`, regardless of active state. | Pending Counselor account exists with null team until approval. | Resolved by additive migration `0012_public_staff_registration.sql`; migration `0002` and migrations `0001`–`0011` remain unchanged. |
| CF-04 | `docs/management/PAs/PA5/Staff_Registration_Decision.md` DEC-13 | Earlier Counselor flow used join code and immediate activation. | Team ID request, inactive pending account, approval before activation. | Implemented as specified; DEC-13 remains intact and its dated addendum records the Counselor clarification. |

## Implemented project structure

```text
src/backend/src/modules/auth/
  auth.routes.js                 # public registration, request and decision endpoints
  auth.service.js                # transactions and credential verification
  auth.security.js               # existing Origin/CSRF and rate-limit conventions
src/backend/src/db/migrations/
  0012_public_staff_registration.sql # request table and revised users team CHECK
src/backend/tests/integration/
  auth.test.js                   # registration/auth behavior after conflict reconciliation
src/frontend/src/pages/
  Login.jsx                      # registration entry link
  Register.jsx                   # Manager and Counselor registration flows
  TeamRequests.jsx               # Manager team-scoped review queue
```

The migration sequence was selected from the repository at implementation time and is `0012`; migrations `0001`–`0011` remain unchanged. No backend task ID is assigned because the PA5 task distribution did not provide one. The missing requirements index was disregarded for scope/owner as directed.

## Handoff

The implementation and validation for the assigned scope are complete: F01/UC-001 public registration and the initial team setup/membership-request actions needed by that flow. The task list does not expand into the rest of F02–F03 or feature 011. The PA5 task distribution remains the scope/owner source by explicit task-owner direction; no BE ID is assigned or invented. T013 reconciled the historical Feature 004 policy and old 404 expectation. T014 validation results are recorded in [quickstart.md](quickstart.md). This handoff does not claim owner acceptance.
