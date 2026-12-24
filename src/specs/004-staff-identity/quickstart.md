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

## PA5 F02 verification scenarios

These scenarios validate the PA5 F02 extension after its implementation is authorized. They are
not part of the historical BE-07–10 results above. The dated record below verifies only the
automated CRUD and authorization subset; snapshot and disbandment scenarios remain unverified.

**Disbandment gate**: Do not make disbandment available until all team-scoped CRM paths exclude
Leads with `team_id = NULL`, that isolation is tested, and the snapshot caveat is persisted and
shown in the UI. The 2026-12-13 approved decision keeps the seven unresolved legacy Leads
unchanged; mapping/backfill is optional and is not required to pass this gate.

1. **Create and stable ID**: as Admin, create a team with a valid name and optional description.
   Confirm the system generates a unique Team ID, displays it, and rejects a client attempt to set
   or replace that ID. Confirm duplicate team names follow the approved case-insensitive unique
   rule across active and disbanded teams.
2. **Role and organization boundary**: confirm Admin can list and manage teams only in the
   Admin's organization. Confirm a Manager can view only the current team's details/history and
   cannot create, edit, or disband; confirm a Counselor cannot administer teams.
3. **Edit and retained history**: edit permitted team fields and verify Team ID is unchanged.
   Confirm disbanded teams cannot be edited or reactivated and their identity/history remains
   readable within the authorized Manager scope.
4. **Final snapshot**: prepare known Active Lead, Open Task, and Overdue Task counts per Counselor
   and for the team, including an ownerless Lead associated with that team and active Leads whose
   `team_id` is NULL. Disband as Admin and reconcile the single persisted snapshot row, timestamp,
   per-Counselor metrics, and team totals with the pre-mutation values. Confirm the organization
   aggregate `unscopedActiveLeads` counts active, non-archived NULL-team Leads, with
   `teamMetricsExcludeUnscopedLeads: true`; verify none of those Leads is allocated to any team or
   Counselor. Confirm the UI shows the count and warning, and that a second snapshot is not created.
5. **Atomic lifecycle effects**: verify active Managers remain attached and active for read-only
   history, Counselors become inactive with `team_id = NULL` while their accounts and membership
   history remain, Lead `team_id` is cleared while `owner_id` and historical records remain, open
   tasks close, future appointments are cancelled with the
   approved reason, pending requests become `cancelled`/`team_disbanded` with null decision actor,
   and an audit event is committed. Confirm all NULL-team Leads remain unchanged and inaccessible
   through team-scoped list/detail/search/duplicate/count/dashboard/report/AI/assignment/mutation
   paths before, during, and after the disband transaction.
6. **Failure and race behavior**: force an isolated persistence failure at each required stage
   and confirm the transaction leaves no partial effects. Race Manager approval against
   disbandment and confirm exactly one request terminal outcome. Use only a dedicated isolated
   database; never shared or production data.

## PA5 F02 automated verification — 2026-12-13

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5`.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, run 1:** 138 tests passed, 0 failed.
- **Integration, run 2:** 138 tests passed, 0 failed.
- Both integration runs included the five CRUD and team-authorization tests in
  `src/backend/tests/integration/team-management.test.js`. This confirms automated coverage for
  team creation/ID handling, organization scope, case-insensitive duplicate names, Manager scope,
  and Manager/Counselor mutation denial, including read-only handling of an inactive team.
- This result does **not** verify snapshot metrics, disband orchestration, rollback/race behavior,
  or manual cases `TC-F02-08` and `TC-F02-09`.
- **T025 remains incomplete** while T022–T024 (snapshot, disband orchestration, and retained
  history access) remain outstanding.
- The legacy Lead mapping remains unapproved. Do not infer it from owner, creator, or current team
  membership; this verification does not change that gate.

## PA5 F02 automated verification — 2026-12-14

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5`.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, run 1:** 155 tests passed, 0 failed.
- **Integration, run 2:** 155 tests passed, 0 failed.
- Both integration runs included `T022 captures one isolated pre-disband snapshot with team metrics
  and NULL-team caveat`. The test verifies team/Counselor Lead metrics, task metrics, and persistence
  of the unscoped Lead count and exclusion flag.
- T022 snapshot coverage passed; this does **not** verify disband orchestration, rollback/race
  behavior, or manual cases `TC-F02-08` and `TC-F02-09`.
- The legacy Lead mapping remains unapproved. Do not infer it from owner, creator, or current team
  membership; this verification does not change that gate.

## PA5 F02 automated verification — 2026-12-14 (T024 backend/API)

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5`.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, run 1:** 156 tests passed, 0 failed.
- **Integration, run 2:** 156 tests passed, 0 failed.
- Both integration runs passed `T024 Managers can read only their disbanded team snapshot and
  NULL-team caveat`. This confirms the read-only backend API and coverage for Manager authorization,
  team/organization scope, active teams without snapshots, and the persisted unscoped count and
  exclusion warning.
- The Manager UI is implemented to display the snapshot and `unscopedActiveLeads` exclusion warning,
  but it has not been verified by manual checks or frontend tests. The harness result above confirms
  only the backend API; it does not confirm UI behavior. T023 disband orchestration and T025 remain
  incomplete, so this does not establish disbandment readiness or enable disbandment.

## PA5 F02 automated verification — 2026-12-14 (T023 service happy path)

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5`.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, run 1:** 157 tests passed, 0 failed.
- **Integration, run 2:** 157 tests passed, 0 failed.
- Both integration runs passed `T022 captures one isolated pre-disband snapshot with team metrics
  and NULL-team caveat`, `T024 Managers can read only their disbanded team snapshot and NULL-team
  caveat`, and `T025 service disbands an isolated team atomically with snapshot and all lifecycle
  effects`.
- The T025 test confirms the successful service flow only. Failure rollback and approval/disband
  race behavior remain unverified. The T024 harness evidence confirms the backend API; the Manager
  UI has not been manually or frontend-test verified.
- T025 remains incomplete. The orchestration service is not connected to a route; team disbandment
  is not enabled or established as ready.

## PA5 F02 automated verification — 2026-12-14 (T025 rollback)

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5`.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, run 1:** 158 tests passed, 0 failed.
- **Integration, run 2:** 158 tests passed, 0 failed.
- Both integration runs passed the T025 successful team-disband flow and
  `T025 rolls back all disband effects when the team audit insert fails`.
- Approval/disband race behavior has not been tested; T025 remains incomplete pending that
  coverage. The disband orchestration remains unconnected to a route and is not enabled.

## PA5 F02 automated verification — 2026-12-14 (T025 race)

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5`.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, initial run:** 158 of 159 tests passed; the T025 race test failed an assertion.
- **Integration, run 1 after the test fix:** 159 tests passed, 0 failed.
- **Integration, run 2 after the test fix:** 159 tests passed, 0 failed.
- Both post-fix integration runs passed `T025 service disbands an isolated team atomically with
  snapshot and all lifecycle effects`, `T025 rolls back all disband effects when the team audit
  insert fails`, and `T025 approval and team disband serialize without conflicting request or
  membership effects`.
- The initial 158/159 run is retained as a failure record; it is not a passing run. Approval/disband
  race coverage passed after the lock-probe fix. Disbandment remains disabled pending Feature 006
  T060 isolation gates and verification of the UI/caveat presentation.

## PA5 F02 automated verification — 2026-12-25 (current workspace)

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5` in the harness container.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, run 1:** 170 tests passed, 0 failed.
- **Integration, run 2:** 170 tests passed, 0 failed. The harness completed both integration runs
  against its isolated, temporary PostgreSQL container and removed that container on exit.
- The run confirms the current automated suite, including the available team disbandment and
  rollback/race coverage. It does not establish that disbandment is ready to enable: the feature
  remains gated off pending the Feature 006 T060 isolation gate and UI/caveat verification.

## PA5 F02 automated verification — 2026-12-25 (F03 T060 gate)

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5` in the isolated harness container.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, run 1:** 174 tests passed, 0 failed.
- **Integration, run 2:** 174 tests passed, 0 failed.
- Feature 006 T060 NULL-team quarantine coverage passed across Lead and related CRM access paths.
- Team disbandment remains disabled; this run does not enable the route or confirm the Manager
  history/caveat UI.

## PA5 F02 Manager history UI verification — 2026-12-25

- Local-only `TEAM_DISBANDMENT_ENABLED=true` was set in the ignored `src/backend/.env` so the
  Admin could disband the synthetic team in the local development database. The checked-in
  `src/backend/.env.example` remains `false`; this does not enable the feature for other
  environments.
- After disbandment, the Manager page displayed the retained read-only team record, capture time,
  team totals, Counselor roster and per-Counselor metrics, `unscopedActiveLeads`, and the warning
  that team metrics exclude Leads with `team_id = NULL`.
- The screenshot showed no team edit, reactivation, or disband controls for the Manager. This
  manually verifies the T024 history/caveat UI for the shown local account and team.
- Combined with the 2026-12-25 T060 harness result (Unit 22/22; Integration 174/174 in both runs),
  the recorded F02 disbandment gates are satisfied for this local workspace. Production/default
  configuration remains off unless an operator explicitly sets the feature flag.

## PA5 F02 team administration status — 2026-12-25

- T019–T021 implementation is present: migration 0016 performs a serialized normalized-name
  collision preflight and creates the unique index; organization-scoped Admin team CRUD is in the
  backend; the frontend displays immutable Team ID, description, errors, and read-only disbanded
  state.
- The 2026-12-25 isolated harness run passed Unit 22/22 and Integration 174/174 in each run,
  including team creation/immutable ID, duplicate-name, and Manager-scope cases.
- The supplied Manager screenshot manually confirms the disbanded team details, snapshot,
  Counselor roster, `unscopedActiveLeads` count and caveat. The user also manually confirmed that
  Admin can create a team, assign staff, and edit/save the description. The frontend has no
  configured test runner.
- After the Manager `/users` list was restricted to the current team, the user manually refreshed
  the Manager page and confirmed the list no longer showed users from other teams.
- After the one-team manual disband check, local `TEAM_DISBANDMENT_ENABLED` was set back to
  `false` in the ignored `src/backend/.env`. Restart the backend process for this change to take
  effect. The checked-in `.env.example` remains `false`.

## PA5 F02 regression after Manager user-list scope adjustment — 2026-12-25

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5` in the isolated harness container.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, run 1:** 174 tests passed, 0 failed.
- **Integration, run 2:** 174 tests passed, 0 failed.
- The Manager `/users` endpoint now filters results to the current team; the user manually
  refreshed the Manager page and confirmed other-team users were no longer shown. This harness
  run confirms the full suite remains green, but no focused integration assertion for this new
  filter was added in this change.
- The harness completed successfully with its isolated test database. `git diff --check` passed.
