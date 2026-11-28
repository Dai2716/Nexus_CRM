# Verification Record: PA3 Lead Management

**Status**: T042–T045 complete for the verified UC-LM-01–08 API journeys and local performance/evidence run. One unrelated unit-test shutdown check remains failing; browser-driven UI behavior is not claimed.

## Environment

- Date: 2026-11-05
- Bulk-50 evidence run: 2026-11-06 Asia/Saigon (2026-11-05 17:06 UTC)
- Host: Windows; Docker 29.9.3 accessed through WSL2
- Backend runtime: Node.js 22.23.4 in Docker (`node:22-bookworm-slim`)
- Database: PostgreSQL 16 in a disposable, marked `nexus_crm_test` container with a temporary filesystem
- Frontend build: Node.js 22 Docker container using a temporary copy of the source

## Checks and outcomes

| Check | Outcome | Details |
|---|---|---|
| Focused CRM acceptance test | Passed, 1/1 | Exercises UC-LM-01–08 core API paths: create and duplicate confirmation, multi-course data, masked list data, scoped detail, edit and duplicate checks, stage transitions/reasons, quick search, assignment/workload/role boundaries, open-record transfer, completed-history retention, notifications, stale versions, atomic bulk assignment, archive rules, audits, and history persistence. |
| Backend integration suite | Passed, 31/31 | Full integration suite passed against the isolated PostgreSQL database. The CRM acceptance case was then extended with an additional multi-course assertion and the focused test passed again. |
| Backend integration suite replay | Passed, 30/30 twice before CRM test was added | Confirmed the existing suite could rerun against the same isolated database. |
| Backend unit suite | Incomplete, 12/13 | `SIGTERM drains the actual server process and exits cleanly` timed out waiting for the child server to emit its startup line; it was killed at the test deadline. This persisted with an extended 15-second diagnostic run. The CRM integration suite passes independently. |
| Frontend production build | Passed | `vite build` completed successfully in the isolated Node 22 container. |
| `git diff --check` | Passed | No whitespace errors; Git reported only its standard line-ending conversion notices. |

## T043 create/list performance (SC-002)

Measured with `src/backend/scripts/benchmark-leads.js` in a disposable Docker environment: Node.js 22.23.4 on Linux, PostgreSQL 16, 1,000 synthetic active leads owned by the authenticated Counselor, and 25 sequential real HTTP samples for each operation. The timer covers request/response handling from the benchmark client; there was no concurrent load. The sample set is intentionally modest and should be treated as a local baseline, not a production capacity claim.

| Operation | Median | p95 | Maximum | SC-002 target |
|---|---:|---:|---:|---:|
| Create | 25.16 ms | 28.82 ms | 39.89 ms | ≤2,000 ms |
| List (limit 100) | 15.27 ms | 20.53 ms | 31.36 ms | ≤2,000 ms |

Both measured p95 values met SC-002 under these conditions. The benchmark verifies one lead create request at a time and a first-page list; it does not measure concurrent traffic, cold production infrastructure, or high-cardinality filter combinations.

## T044 bulk assignment performance and T045 persistence evidence (SC-005)

Measured by `src/backend/scripts/benchmark-bulk-assignment.js` on the same disposable Docker setup: Node.js 22.23.4 on Linux, PostgreSQL 16, 1,000 synthetic background active leads, and 10 sequential bulk assignment requests of 50 fresh leads each. The request timer includes authorization, the transaction, audit and assignment-history writes, post-commit notification delivery, and the JSON response. No concurrent load was generated.

| Operation | Median | p95 | Maximum | SC-005 target |
|---|---:|---:|---:|---:|
| Bulk assign 50 leads | 538.86 ms | 620.53 ms | 620.53 ms | <1,000 ms |

All 10 requests returned 50 updated leads and 50 delivered notifications. After each request, a direct PostgreSQL query verified 50 updated lead owners/versions, 50 assignment-history rows sharing the bulk operation ID, 50 audit rows, 50 delivered outbox rows, and 50 persisted in-app notifications. The machine-readable measurements and counts are captured in [bulk-assignment-benchmark.json](../../../docs/management/PAs/PA3/E_Implementation/Evidence/bulk-assignment-benchmark.json). These local sequential results meet SC-005; they do not represent production or concurrent-load capacity.

T045 runtime/persistence evidence for the Lead Management functional group consists of the passing UC-LM-01–08 integration acceptance outcome recorded above and the directly captured bulk assignment/runtime persistence measurements linked here. No browser-driven UI screenshot was captured, and frontend behavior beyond successful production compilation has not been runtime-verified.

The Docker harness's shell script has CRLF line endings in this checkout, which Bash rejects. Verification used temporary LF-normalized copies of the harness, removed after each run; the tracked harness was left unchanged. A direct frontend dependency install on the Windows-mounted directory hit `EPERM`, so the successful build ran on a temporary container copy instead.

## Scope and remaining work

T042 verifies the supported UC-LM-01–08 backend use-case journeys and frontend compilation; it does not claim browser-driven UI verification. The standalone backend unit-test shutdown case remains failing and should be diagnosed separately. T009 now uses the user-approved PNG-only prototype set; SVG files are not used as Part D screenshots. T046 report/index work is complete. T047 is deferred until submission preparation.

## T052 focused acceptance — 2026-11-27

**Focused result: PASS, 2/2 tests.** Ran `node --test --test-concurrency=1 tests/integration/appointment-scheduling.test.js` in Node.js 22.23.4 (`node:22-bookworm-slim`) against a fresh PostgreSQL 16 Docker container with a tmpfs data directory and the `nexus-crm:isolated-test:v1` marker. The container and its data were removed on exit. Fixtures used synthetic organizations, users, leads and appointments.

Coverage: Counselor self and active same-team proctor selection; Manager explicit proctor requirement and same-team selection; rejection of cross-team, inactive, foreign-organization and Admin requests; invalid lead stage and `end_at <= start_at`; staff and learner overlap conflicts with 409 `APPOINTMENT_TIME_CONFLICT`; adjacent intervals accepted; UTC+7 offset preserved as the same instant; calendar and Lead detail visibility; reminder assignee and `due_at` at appointment start; linked timeline activity; exactly one schedule audit; and no partial appointment/task/activity/audit writes when each of those four inserts is forced to fail. Conflict and invalid requests were checked for unchanged record counts. Browser-level dialog cancellation, rendered timezone presentation, and Vietnamese/English switching were not exercised.

The focused run exposed that the error middleware replaced the domain conflict code/message with generic `CONFLICT`. The middleware now preserves `APPOINTMENT_TIME_CONFLICT`, its fixed message, and the already-filtered conflict details. The focused suite passed after this correction.

## Broader backend checks — 2026-11-27

| Check | Outcome | Details |
|---|---|---|
| `npm run test:unit` in Node 22 Docker | FAIL, 12/13 | `SIGTERM drains the actual server process and exits cleanly` failed because the child process exit code was `null` instead of `0`. |
| `node tests/run.js integration` in fresh marked PostgreSQL 16 Docker | PASS, 43/43 | Reran after fixes below. Lead flows, migration replay/concurrency/adoption, seed repeat, legacy upgrade paths, and F07 enrollment conversion all passed. |
| Focused UC-003 integration file | PASS, 2/2 | Detailed coverage above; run in a fresh disposable database. |
| Frontend production build | PASS | `npm run build` completed with Vite 5.4.21. |

The broader run exposed stale migration-ID lists, fixture/seed appointments missing the now-required `ends_at`, and a domain error code being flattened by middleware. Migration tests now derive applied IDs from migration files; lead fixtures and demo seed appointments include one-hour durations; and the error middleware preserves validated domain codes while exposing only filtered details for appointment conflicts. The disposable PostgreSQL container completed cleanup after the run. Browser-level dialog cancellation, timezone presentation, and language switching remain unverified.

## Update 2026-11-28 (merged `main`)

On merged `main` (`1868ad1`), the backend unit suite passed 13/13 (the shutdown check above no longer fails), backend integration passed 53/53 on an isolated PostgreSQL 16 database, and the frontend build passed. F06/UC-003 browser checks (scheduling, pre-submit dialog cancellation, timezone display) were accepted at Scrum Meeting 3. See `docs/management/PAs/PA4/F_Reports/Weekly_Reports.md`.
