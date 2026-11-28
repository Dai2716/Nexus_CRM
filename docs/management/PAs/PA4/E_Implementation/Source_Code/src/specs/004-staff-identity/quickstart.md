# BE-07 verification

From repository root: `bash src/backend/scripts/test-docker.sh`.
Expected: unit and real PostgreSQL integration suites pass; integration runs twice on the same
marked *_test database. Only harness-owned containers/test schemas/fixtures are removed.

For a separate development database: configure backend .env, run `npm run db:migrate` in
`src/backend`, then use [bootstrap contract](contracts/bootstrap.md). Inspect users/teams/sessions
through authorized DB access; repeat bootstrap must leave the original password hash unchanged.
Legacy DB needs explicit `--baseline-existing` as in the [runbook](../../backend/README.md).
Invalid legacy identities/membership/hash must stop 0002 with prior data/version preserved;
review through secure DB tooling (CLI intentionally hides row values). No reset/down script.

## Results — 2026-10-04 21:28 +07:00

- Before implementation: `bash src/backend/scripts/test-docker.sh` FAIL as expected: 12/12 unit,
  10/17 integration; 7 new cases detect missing constraints/session migration/bootstrap.
- After implementation: PASS 12/12 unit, 17/17 integration twice.
- Added forced bootstrap-insert failure, real production CLI no-op/redaction, expired legacy token
  preservation, inactive login and whitespace-only names; final suite PASS 12/12 unit,
  18/18 integration twice (exit 0). Invalid legacy accounts/token timestamps/hashes roll back 0002.
- Baseline migration/auth-controller/frontend/Compose preservation, diff/link checks PASS;
  no labelled test containers remain. No new dependencies; runtime Node v22.23.3, PostgreSQL 16.
- Spec checklists 4/4, FR-001–005 → T001–009 coverage 100%; no unmapped requirement/task or
  constitution conflict. Spec Kit prerequisites PASS; no extension hooks installed.
- Initial tasks file write used the wrong working-directory prefix and failed; corrected the
  path and reran prerequisites successfully before implementation (no source side effect).
- Session enforcement/public registration removal are BE-08–10; not full-stack/live AI/NFR evidence.
  No commit/push in this task. Root BACKEND_WORKLOG.md retains the handover history.

## BE-08–10 results — 2026-10-05 06:56 +07:00

- Extended existing feature rather than creating another feature/evidence directory. FR-001–011
  map to T001–018; checklists 4/4, requirements coverage 100%, no unmapped tasks/constitution conflict.
- Before implementation: Docker unit suite FAIL 12/13 because the new cookie-policy test imports
  the not-yet-created auth.security module; integration was not run by the fail-fast harness.
- First full implementation run PASS 13/13 unit + 26/26 integration twice. Added issuance rollback,
  stale-password login/logout races, all-private-route guard and 0003 bridge-backfill test.
- Final `bash src/backend/scripts/test-docker.sh` PASS 13/13 unit + 30/30 integration twice, exit 0.
  Includes real bcrypt/login/cookies, rate-limit shared across app instances, atomic one-winner
  refresh, refresh/password rollback triggers, revocation, expiry, deleted/inactive/current role,
  CSRF and no credential leakage. Containers removed; no shared DB or auth bypass.
- Diff/link/immutable0001/0002/dependency-lock/feature-prerequisite checks PASS. No new dependencies.
- HTTP behavior: [auth contract](contracts/auth.md). Run migration0003 before this code.
  Frontend must supply the CSRF marker; frontend/full-stack acceptance remains pending.
- No commit/push, full-stack/live AI/NFR benchmark; BE-11+ permission/resource scope pending.

## Final pre-push verification — 2026-10-05 17:13 +07:00

User authorized pushing BE-07–10. Re-ran root `bash src/backend/scripts/test-docker.sh`: PASS
13/13 unit, 30/30 integration, 30/30 repeated integration; exit0, test containers removed.
No code change since this run. Diff/feature/dependency/ignore checks PASS. Actual pushed SHA and
branch are recorded in the root worklog after remote confirmation; full-stack/FE review pending.
