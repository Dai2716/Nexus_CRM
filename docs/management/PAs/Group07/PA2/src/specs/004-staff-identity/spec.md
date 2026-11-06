# Feature Specification: Staff identity foundation

**Branch:** `feat/staff-identity` | **Created:** 2026-10-04 | **Status:** Existing baseline implemented; PA2 role alignment pending
**Scope:** BE-07–10; depends on accepted BE-06. This PA2 copy follows the approved two-role target:
Manager and Counselor only. It supersedes the earlier Admin/Manager/Counselor model in the referenced
backend contract; backend permissions and legacy role data require migration before implementation
can claim alignment. BE-11–17 remain future work.

## User Scenarios & Testing

### US1 — Preserve and validate staff identity (P1)
As a Manager, I need one identifiable staff account per email and valid team membership.
Acceptance: case/space variants cannot create another account; Manager and Counselor accounts require one
team from their organization. Existing IDs, passwords and business rows
survive upgrade. Invalid legacy accounts stop the upgrade without partial changes.

### US2 — Prepare revocable sessions (P1)
As staff, I need login sessions to have an owner, expiry and revocation state.
Acceptance: existing refresh credentials retain their hashes/expiry/revocation while being linked
to sessions; a credential cannot link to another user's session. Credentials are never stored raw.
BE-07 prepares storage; BE-08–10 implement issuance and enforcement below.

### US3 — Bootstrap safely (P1)
As the authorized operator, I need to bootstrap the initial Manager deliberately, without public signup.
Acceptance: explicit opt-in and valid credentials create one Manager; a repeat preserves identity
and password; conflicting/partial/multiple-organization states fail without creating rows.
Synthetic demo/role fixtures remain repeatable and never overwrite real credentials.

### US4 — Staff login and identity (P1, BE-08)
Valid normalized email/password returns an allowlisted identity and access token plus refresh cookie;
wrong/missing/inactive credentials have uniform 401, invalid fields 400, rate excess 429.
Public registration is removed. Login creates session and hashed credential atomically.

### US5 — Revocation and password change (P1, BE-09)
Refresh rotates exactly once atomically within the same session; logout revokes that session,
including access tokens. Password change requires Bearer identity and correct old password,
then invalidates all sessions and requires re-login. Failure rolls back credentials/revocations.

### US6 — Trusted current identity (P1, BE-10)
Every private request requires signed, unexpired access plus active unexpired session/account;
role/team come from current staff records. Forged/missing/expired/revoked/deleted identities deny.
Cookie mutations require trusted origin/CSRF marker; health remains public, cookies use deployment
secure policy, matching clearing attributes, and responses/logs expose no credentials.

### Edge cases
Duplicate normalized legacy email; blank email/name; malformed password/token hash;
missing or cross-organization team; expired/revoked refresh credentials; concurrent bootstrap;
existing staff without the requested Manager; demo seed alongside existing non-demo organization.

## Requirements

- **FR-001:** Enforce normalized unique account email, nonblank identity, supported roles,
  password hashes and active state; preserve valid legacy data. No automatic conflict repair.
- **FR-002:** Manager and Counselor are the only application roles; both require one same-organization team.
- **FR-003:** Store session owner/expiry/revocation and associate existing hashed refresh credentials
  without losing data; reject malformed hashes and mismatched session owners.
- **FR-004:** Explicit bootstrap creates only the initial active Manager with operator credentials;
  repeats are no-ops, conflicts and invalid input leave no partial data and reveal no secrets.
- **FR-005:** Demo seed and multi-role/two-team/inactive fixtures stay isolated and repeatable;
  no password resets, extra organizations in a populated application, or shared-data test cleanup.

- **FR-006 (BE-08):** Strict normalized login and bounded password input; uniform credential errors,
  hashed-IP DB rate guard (10 attempts per 15 minutes including successes), allowlisted identity.
- **FR-007 (BE-08):** Atomically issue session/refresh hash and JWT access; no public registration.
- **FR-008 (BE-09):** Atomic single-use refresh; expiry/revocation/logout enforce session lifecycle,
  logout idempotent and isolated to its session; existing access remains valid only until session revoke.
- **FR-009 (BE-09):** Strict `{oldPassword,newPassword}`; new password ≥12 chars/≤72 UTF-8 bytes;
  verify old password, update hash and revoke all sessions/tokens atomically; respond 204/re-login.
- **FR-010 (BE-10):** Authenticate all private routes using current DB session/active account,
  never client/JWT role or team; reject invalid algorithm/issuer/audience/UUID/expiry/session.
- **FR-011 (BE-10):** Require exact configured Origin and marker 1 for cookie mutations; use
  httpOnly/sameSite lax/path /api/auth with Secure except local HTTP development/test; clear identically.

## Key Entities
Staff account, team membership (one team on the account), session, hashed refresh credential,
organization boundary. Two fixed application roles, Manager and Counselor; no Admin application role,
editable role catalog, or new tenant management. Legacy Admin records require an explicit, verified
migration to Manager before the role model can be considered aligned.

## Success Criteria
- **SC-001:** All specified invalid identities/memberships/credentials are rejected in isolated tests.
- **SC-002:** Valid legacy identity and credential fields compare equal before/after upgrade;
  a failed upgrade leaves earlier data and applied-version history unchanged.
- **SC-003:** Repeated/concurrent bootstrap produces one Manager and preserves the original password.

- **SC-004:** Real-password integration cases cover login/identity/rate/refresh/logout/password
  change, expiry/inactive/stale-role and CSRF/cookies with no auth bypass; repeat suite cleans up.
- **SC-005:** Concurrent refresh has one winner; concurrent password mutation cannot leave a usable
  session based on stale credentials; injected transaction failure preserves original state.

## Assumptions and Boundaries
Email identity uses trim + lowercase, preserving the existing global uniqueness boundary.
Legacy incompatible data needs operator review; no deletion/renaming/password repair is authorized.
Bootstrap uses at least 12 characters and at most 72 UTF-8 bytes, without a default password.
Team active-state storage is prepared here; active-team mutation rules belong to BE-13.
Legacy JWTs without sid require re-login after upgrade; existing valid refresh cookies may rotate.
Session lifetime is absolute 7 days from login (refresh does not extend it). Rate key is the actual
socket IP (trust proxy stays disabled), HMAC hashed with runtime secret; expired counters clean lazily.
Password identity/mutation scope is staff auth only; account-admin edits/scope are BE-11–13.
The frontend must add the CSRF marker; frontend integration/refresh retry belongs to later handover.
