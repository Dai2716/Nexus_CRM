# Quickstart: Public Staff Registration and Team Initialization

Implementation status: Implemented (T001–T013); validation is incomplete. Verification records
below are dated individually; no scenario is claimed as passed unless listed.

## Prerequisites

- Use an isolated synthetic PostgreSQL test database satisfying the existing integration-test guard.
- Use the current approved migration chain, including additive migration 0013; do not edit or reapply migrations 0001–0012.
- Provision exactly one organization and an active Administrator using the existing bootstrap workflow.
- Configure the frontend origin and send the exact `Origin` and `X-CSRF-Protection: 1` marker for browser mutations.
- Use synthetic emails and passwords only.

## Scenarios to verify

1. **Manager registration**: Submit valid Manager details. Expect one active Manager and one same-organization team committed atomically. No session is issued; the Manager signs in manually.
2. **Counselor request**: Submit valid details and an active Team ID. Expect an inactive Counselor with `team_id = NULL` and one pending request with that `requested_team_id` and seven-day expiry. No login session or CRM access is available.
3. **Manager approval**: An active Manager in the requested team approves. Expect the request approved, Counselor team assigned, and account activated atomically. Counselor signs in manually.
4. **Wrong-team decision**: A Manager outside the requested team cannot read/change the request. No account activation or team assignment occurs.
5. **Manager rejection**: The request becomes rejected; the Counselor remains inactive and teamless.
6. **Withdrawal**: Counselor supplies the existing account credentials for a pending request. Expect withdrawn status, inactive/teamless account, and no session.
7. **Expiry**: An undecided request reaches seven days. Expect expired status and continued inactive/teamless account. Approval after the deadline is denied.
8. **Reapplication**: After rejection, withdrawal, expiry, or F02 cancellation, the Counselor reauthenticates with the existing email/password and submits a Team ID. Also exercise a former active Counselor whose team was disbanded: confirm F02 history proves eligibility. Expect a new pending request for the same account, preserving prior history and preventing duplicate users. The account stays inactive/teamless and cannot access CRM until an active Manager in the requested team approves; only then does approval assign the new team and activate that same account. Reapplication while a request is pending is rejected.
9. **Schema boundary**: A pending or terminal unsuccessful Counselor with null `team_id` is allowed by the revised constraint; an active Counselor with null team is rejected; cross-organization team assignment is rejected.
10. **Role and field tampering**: Submit `role=admin`, `orgId`, `team_id`, `is_active`, or forged request/user IDs. Expect rejection and no mutation.
11. **Duplicate/race and rollback**: Concurrent duplicate Manager emails create at most one account/team. Concurrent requests for one Counselor create at most one pending request. Injected DB failures leave no partial account/team/request state. Concurrent terminal transitions have one winner.
12. **Rate/origin protection**: Exceed the registration limit or submit an untrusted Origin/missing CSRF marker. Expect denial without state changes.
13. **Feature-004 conflict regression**: Public registration follows Feature 012 rather than the historical 404 policy; preserve login, refresh, logout, password-change, CSRF, and session-revocation behavior.

## Validation commands

Run backend validation in its disposable PostgreSQL container, then install and build the frontend
from the repository root:

```sh
bash src/backend/scripts/test-docker.sh
npm ci --prefix src/frontend
npm --prefix src/frontend run build
```

Never point integration tests or registration flows at a shared or real database. Live browser checks and database integration checks are separate evidence.

## T014 verification record — previous attempt, 2026-12-01

- **FAIL — Unit tests**: `npm --prefix src/backend run test:unit`. Four tests passed and two test files failed during module loading because backend dependencies `dotenv` and `express` are unavailable in this checkout.
- **NOT RUN — Integration tests**: `npm --prefix src/backend run test:integration` was not run because `TEST_DATABASE_URL` is absent. An isolated `*_test` database and its marker guard could not be verified. No database URL was printed or used.
- **FAIL — Frontend build**: `npm --prefix src/frontend run build`. The command could not start because `vite` is unavailable in this checkout.

The failures are dependency/setup issues outside Feature 012's implementation files. No implementation or migration changes were made for this verification run.

## T014 verification record — retry, 2026-12-01

- **FAIL — Backend Docker harness**: `bash src/backend/scripts/test-docker.sh` could not connect to the Docker daemon (`docker.sock` was absent). The script stopped during image inspection/pull before creating its PostgreSQL container or reaching backend `npm ci`; unit tests and both integration-test runs were **NOT RUN**. No shared database was used.
- **FAIL — Frontend dependency install**: `npm ci --prefix src/frontend` failed with `npm error Exit handler never called!`; npm also reported it could not write its log under `~/.npm/_logs`.
- **NOT RUN — Frontend build**: `npm --prefix src/frontend run build` was not run because the lockfile install failed.

No package manifest, lockfile, application code, test, or migration was changed during this retry. The remaining failures require a working Docker daemon and a successful frontend dependency installation.

## T014 verification record — retry after environment recheck, 2026-12-01

- **NOT RUN — Backend Docker harness**: `bash src/backend/scripts/test-docker.sh` was not repeated after `docker version` confirmed the daemon was still unavailable. The previous harness attempt and its failure are recorded above; no backend tests ran in this retry.
- **FAIL — Frontend dependency install**: `NPM_CONFIG_CACHE=/private/tmp/nexus-crm-frontend-npm-cache npm ci --prefix src/frontend` failed again with `npm error Exit handler never called!`. This time npm wrote its debug log under the temporary cache directory.
- **NOT RUN — Frontend build**: `npm --prefix src/frontend run build` was not run because `npm ci` failed.

No package manifest, lockfile, application code, test, or migration was changed in this retry. Remaining blockers: Docker daemon unavailable and npm CLI/cache installation failure.

## T014 verification record — user-requested retry, 2026-12-01

- **NOT RUN — Backend Docker harness**: `bash src/backend/scripts/test-docker.sh` was not started because the preflight `docker version` check returned `permission denied` for the Docker API. The earlier harness failure remains recorded above; no shared database was used.
- **FAIL — Frontend dependency install**: `NPM_CONFIG_CACHE=/private/tmp/nexus-crm-frontend-npm-cache npm ci --prefix src/frontend` again failed with `npm error Exit handler never called!`.
- **NOT RUN — Frontend build**: `npm --prefix src/frontend run build` was not run because `npm ci` failed.

No package manifest, lockfile, application code, test, or migration was changed in this retry. Remaining blockers: Docker API permission and npm CLI dependency-install failure.

## T014 verification record — integration assertion fixes, 2026-12-01

- **PASS — Backend Docker harness**: `bash src/backend/scripts/test-docker.sh` completed with exit code 0. Backend dependencies installed from the lockfile; unit tests passed; both integration-test runs completed successfully. The final TAP summary reported 73 tests passed and 0 failed. The harness used its disposable PostgreSQL container and completed its cleanup.
- **NOTE — Backend dependency audit**: the locked install reported 3 dependency advisories (1 moderate, 2 high). No audit fix was applied and no manifest or lockfile was changed.
- **NOT RUN — Frontend build**: not part of this assertion-investigation run. The earlier frontend install/build results remain recorded above.

The two integration failures were incorrect assertions: withdrawal correctly records `decided_at` with a null `decided_by`, and the staff route returns the database field `full_name`. The tests now assert those contract/response shapes; no application code was changed.

## T014 latest validation summary — 2026-12-01

- **PASS — Frontend dependency install**: `npm ci --prefix src/frontend` completed successfully (latest result provided by the task owner).
- **PASS — Frontend build**: `npm --prefix src/frontend run build` completed successfully; Vite build finished (latest result provided by the task owner).
- **PASS — Backend Docker harness**: retained from the run above; unit tests passed, both integration runs completed, 73 passed/0 failed, and the disposable container was cleaned up.

## T014 validation record — latest run, 2026-12-10

- **PASS — Backend Docker harness**: `bash src/backend/scripts/test-docker.sh` completed with exit code 0. The harness used an isolated PostgreSQL container and cleaned it up.
- **PASS — Unit tests**: 13 passed, 0 failed.
- **PASS — Integration tests**: both runs passed; the final run reported 74 passed, 0 failed.
- **NOT RUN — Frontend build**: not run during this validation.

## T014 validation record — latest integration result, 2026-12-12

- **PASS — Integration tests**: the latest supplied harness output reports 133 passed, 0 failed.
- **NOT CONFIRMED — Unit tests**: the supplied output does not confirm the unit-suite result for this run.
- **NOT CONFIRMED — First integration run**: the supplied output does not confirm the result of the first integration run for this harness execution.
- **NOT RECORDED — Harness exit and cleanup**: no supplied result confirms the overall script exit code or container cleanup for this run.

## PA5 F02 disband-cancellation handoff — planned, NOT RUN

This scenario covers the newly approved cross-feature storage decision and is not included in the
historical T014 results above.

1. Create or identify an inactive Counselor with a pending request for an active Team ID. Disband
   that team through Feature 004 using its shared transaction.
2. Confirm the existing request row is retained with terminal status `cancelled`, reason
   `team_disbanded`, `decided_at` populated, and `decided_by` null because the system performed the
   cancellation. Confirm the Counselor remains inactive/teamless and no login session is issued.
3. Confirm the cancelled history is not overwritten, cannot be approved afterward, and the same
   Counselor can credential-verify and submit a fresh request for a different active Team ID.
4. Race a Manager approval with team disbandment in an isolated database; confirm one terminal
   outcome and no partial user/team/request state. Verify rollback when a required F02 transaction
   step fails.

The current migration and implementation do not support this scenario yet. Its schema/service
work is planned as an additive change; do not interpret these steps as executed evidence.
