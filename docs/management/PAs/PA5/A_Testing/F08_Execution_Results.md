# PA5 Manual & Automated Test Execution Results — F08/UC-001
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / Group | Nexus CRM / Group 07 |
| Feature / Use Case | `F08/UC-001` — View Admissions Dashboard and Reports (`FR-038`) |
| Source Cases | [`F08_Test_Cases.md`](F08_Test_Cases.md) |
| Execution Date | 2026-12-20 to 2026-12-22 |
| Environment | Windows 10/11 + WSL2 Ubuntu (PostgreSQL 16 Docker `edu_crm_test`), Node.js 22+, React 18 + Vite |

---

## 1. Automated Harness Verification (PR #75)
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

| Suite | Environment | Result | Notes |
|---|---|---|---|
| `npm run test:unit` | WSL2 Ubuntu (Linux native `/tmp`) | **22/22 Pass** (0 Fail) | Includes `runtime.test.js` `SIGTERM` clean shutdown. (On Windows native: 21/22 pass due to Win32 `TerminateProcess` behavior on `SIGTERM`). |
| `npm run test:integration` (Run 1) | Windows + PostgreSQL 16 (`edu_crm_test`) | **162/162 Pass** (0 Fail) | Includes `tests/integration/dashboard.test.js` covering Manager team scope (`leadTeamReadScopeClause`), Counselor scope, Admin `NULL`-team exclusion, task lead-scope, and F07 enrollment sync. |
| `npm run test:integration` (Run 2) | Windows + PostgreSQL 16 (`edu_crm_test`) | **162/162 Pass** (0 Fail) | Full replay passed with zero flakiness. |

---

## 2. Feature Summary (`F08/UC-001`)
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

| Feature / Use Case | Owner | Total Cases | Passed | Failed | Blocked | Pass Rate |
|---|---|---:|---:|---:|---:|---:|
| `F08/UC-001` Admissions Dashboard | Nguyen Quang Huy (M1) | 12 | 12 | 0 | 0 | 100% |

---

## 3. Detailed Execution Log
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

| Test Case ID | Test Date | Tester | Result (`Pass`/`Fail`) | Actual Result | Linked Bug ID |
|---|---|---|---|---|---|
| `TC-F08-01` | 2026-12-22 | Nguyen Quang Huy | Pass | Manager signed in and opened Dashboard; 5 KPI cards and all 5 report tables loaded with default 30-day range and timestamp. | — |
| `TC-F08-02` | 2026-12-22 | Nguyen Quang Huy | Pass | Custom `From`/`To` dates recalculated period KPIs, `Registrations by course`, and `Lost reasons` while keeping stage & capacity snapshots accurate. | — |
| `TC-F08-03` | 2026-12-22 | Nguyen Quang Huy | Pass | Selecting an in-team Counselor filtered KPIs, stage distribution, and `Counselor workload & outcomes` to that Counselor only (`dashboard.test.js` + UI). | `BUG-F08-01` |
| `TC-F08-04` | 2026-12-22 | Nguyen Quang Huy | Pass | Filtering by `Course` and `Class Status = active` narrowed `Class capacity & schedules` to active intakes of that course; `Registrations by course` filtered by date range and `Course`. | — |
| `TC-F08-05` | 2026-12-22 | Nguyen Quang Huy | Pass | Signed in as Counselor: Counselor filter dropdown is hidden; `My admissions performance` shows only own metrics; `NULL`-team and other-team leads excluded. | `BUG-F08-01` |
| `TC-F08-06` | 2026-12-22 | Nguyen Quang Huy | Pass | Counselor viewed organization-wide `Class capacity & schedules` (`intake_code`, `schedule`, `occupancy/capacity`, `remaining_seats`) with zero student PII exposed. | — |
| `TC-F08-07` | 2026-12-22 | Nguyen Quang Huy | Pass | Clicking **View Chart** rendered horizontal bar charts (`Counselor workload & outcomes` visualizes `Enrolled` count); **View Table** restored tables with filters intact. | — |
| `TC-F08-08` | 2026-12-22 | Nguyen Quang Huy | Pass | Setting `From > To` displayed inline error `"The start date must not be after the end date."` without sending invalid API call; backend also returns `400`. | — |
| `TC-F08-09` | 2026-12-22 | Nguyen Quang Huy | Pass | Clearing `From` or `To` displayed `"Please select a start date."` / `"Please select an end date."` inline. | — |
| `TC-F08-10` | 2026-12-22 | Nguyen Quang Huy | Pass | Querying `2020-01-01` to `2020-01-31` rendered `0` KPIs and clear empty-state hints (`"No active registrations in this period."`) without errors. | — |
| `TC-F08-11` | 2026-12-22 | Nguyen Quang Huy | Pass | Counselor querying another Counselor's `counselorId` received HTTP `403 Forbidden` (`"Counselors can only view their own dashboard reports"`). | — |
| `TC-F08-12` | 2026-12-22 | Nguyen Quang Huy | Pass | Lead conversion + class enrollment incremented `Converted students` and `Active enrollments` (+1); Manager cancellation decremented `Active enrollments` (-1) and restored `remaining_seats`. | — |

---

## 4. Defects Found & Fixed During F08 Verification
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

| Bug ID | Linked TC ID | Summary | Severity | Steps to Reproduce | Expected vs Actual | Owner | Status | Retest Date & Result |
|---|---|---|---|---|---|---|---|---|
| `BUG-F08-01` | `TC-F08-03`, `TC-F08-05` | Dashboard lead & task metrics filtered by `owner_id` only instead of team scope (`team_id`) and linked-lead scope | High | 1. Insert unassigned lead in Manager's team (`team_id = Team A, owner_id = NULL`) and `NULL`-team lead.<br>2. Query `GET /api/dashboard/summary` as Manager, Counselor, and Admin. | **Expected:** Manager includes ownerless Team A leads and excludes `NULL`-team/other-team leads; tasks linked to `NULL`-team/other-team leads are excluded.<br>**Actual:** Initial query omitted ownerless Team A leads and did not filter linked-lead tasks or Admin `NULL`-team leads. Fixed via `leadTeamReadScopeClause` and `taskLeadScope` in PR #75. | Nguyen Quang Huy | Verified | 2026-12-20 — Pass (`162/162` integration) |
