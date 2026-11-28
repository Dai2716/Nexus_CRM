# BE-04–06 verification evidence

Executed 2026-10-04, branch feat/backend-foundation, uncommitted changes over HEAD 1befc79.
Runtime: Node v22.23.3 (node:22-bookworm-slim); PostgreSQL 16.15 (postgres:16-alpine).
All DB operations targeted script-created disposable containers; Compose pgdata was never mounted.

| Actual check / CWD | Result |
|---|---|
| Docker Node `npm ci` / backend | PASS; locked dependencies installed, no dependency resolution changes |
| `node --test tests/unit/*.test.js` / backend (BE-04) | PASS 10/10 at that stage |
| Real PostgreSQL SELECT 1 readiness + pool shutdown smoke / backend | PASS |
| Real unreachable PostgreSQL readiness smoke / backend | PASS: ready 503, live 200, no credentials in response |
| `npm run db:migrate` twice / backend in disposable DB | PASS: first 0001, second already current |
| Node/pg BE-05 probe / backend | PASS: clean/replay/data preservation/concurrency/SQL rollback/recovery/checksum/legacy/seed/production guard |
| Initial `bash src/backend/scripts/test-docker.sh` / root | FAIL: 11/12 unit; test sent SIGTERM twice, child exited by signal |
| Corrected script rerun / root | PASS: unit 12/12, integration 10/10, repeated integration 10/10; exit 0 |
| Docker Node `npm test` / backend | PASS 12/12, repeat after correction |
| Node `--check` / backend | PASS 33 source/test JS files |
| `bash -n src/backend/scripts/test-docker.sh` / root | PASS |
| Dedicated-DB residue query after prior probe/suites | PASS: zero nexus_it/probe/baseline schemas; zero synthetic integration fixture organizations |

Failure retained: the SIGTERM test originally resent the signal when the shutdown log arrived.
Changed only the test to send once; actual shutdown then passed. No application failure was hidden.
A document-link check initially found this not-yet-written evidence file; authored it and reran checks.

Integration cases use real migrations/PostgreSQL/bcrypt/login and verify rollback, immutable/missing
migration rejection, explicit compatible and incompatible/partial legacy adoption, destructive-file
rejection, seed preservation/partial conflicts, actual DB marker guard and fixture cleanup.

Final document/roadmap/package/snapshot/diff checks are recorded in BACKEND_WORKLOG.md.
Spec quality 4/4; 6 FR map to 10 tasks, coverage 100%, no constitution conflict/unmapped requirement.
No extension hooks installed. No full-stack, live AI, BE-07+ auth lifecycle/RBAC acceptance or NFR
benchmark is claimed. Known schema/auth/business gaps remain in the baseline and target contract.

## Pre-push verification — 2026-10-04 19:12 +07:00

- Initial Docker script run: FAIL 11/12 unit at the signal test. Despite the earlier test correction,
  startup still had a race: server_started was emitted before the main process attached handlers.
- Fixed server.js to announce startup only after signal registration; did not add a test delay.
- Targeted SIGTERM regression: PASS 10 consecutive runs.
- Full `bash src/backend/scripts/test-docker.sh` rerun: PASS 12/12 unit, 10/10 integration,
  10/10 repeated integration; exit 0. Containers removed by the script.
- Diff/ignore/lock/snapshot checks PASS. No commit/push, full-stack/live AI or benchmark execution.
