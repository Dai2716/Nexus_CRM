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
