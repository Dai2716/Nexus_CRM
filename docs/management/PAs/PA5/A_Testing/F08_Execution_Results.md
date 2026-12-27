# PA5 Manual & Automated Test Execution Results — F08/UC-001
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

| Field | Value |
|---|---|
| Project / Group | Nexus CRM / Group 07 |
| Feature / Use Case | `F08/UC-001` — View Admissions Dashboard and Reports (`FR-038`) |
| Source Cases | [`F08_Test_Cases.md`](F08_Test_Cases.md) |
| Execution Date | 2026-12-20 (automated) & 2026-12-27 (manual browser UI) |
| Environment | Windows 10/11 + WSL2 Ubuntu (PostgreSQL 16 Docker `edu_crm` / `edu_crm_test`), Node.js 22+, React 18 + Vite (`http://localhost:5173`) |

---

## 1. Automated Harness Verification (PR #75)
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

| Suite | Environment | Result | Notes |
|---|---|---|---|
| `npm run test:unit` | WSL2 Ubuntu (Linux native `/tmp`) | **22/22 Pass** (0 Fail) | Includes `runtime.test.js` `SIGTERM` clean shutdown. (On Windows native: 21/22 pass due to Win32 `TerminateProcess` behavior on `SIGTERM`). |
| `npm run test:integration` (Run 1) | Windows + PostgreSQL 16 (`edu_crm_test`) | **162/162 Pass** (0 Fail) | Includes `tests/integration/dashboard.test.js` covering Manager team scope (`leadTeamReadScopeClause`), Counselor scope, Admin `NULL`-team exclusion, task lead-scope, and F07 enrollment sync. |
| `npm run test:integration` (Run 2) | Windows + PostgreSQL 16 (`edu_crm_test`) | **162/162 Pass** (0 Fail) | Full replay passed with zero flakiness. |

---

## 2. Feature Summary (`F08/UC-001`)
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

| Feature / Use Case | Owner | Total Cases | Passed | Failed | Blocked | Pass Rate |
|---|---|---:|---:|---:|---:|---:|
| `F08/UC-001` Admissions Dashboard | Nguyen Quang Huy (M1) | 12 | 12 | 0 | 0 | 100% |

---

## 3. Detailed Execution Log
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

| Test Case ID | Test Date | Tester | Result (`Pass`/`Fail`) | Actual Result | Linked Bug ID |
|---|---|---|---|---|---|
| `TC-F08-01` | 2026-12-27 | Nguyen Quang Huy | Pass | Manager (`manager@demo.vn`) opened Dashboard; 5 KPI cards (`New leads: 7`, `Tasks: 1/1/1`) and report tables loaded with default 30-day range. [Evidence](evidence/TC-F08-01-manager-dashboard.png) | — |
| `TC-F08-02` | 2026-12-27 | Nguyen Quang Huy | Pass | Custom `From`/`To` dates updated header period (`11/01/2026 → 27/12/2026`) and recalculated period metrics while preserving stage & capacity snapshots. [Evidence](evidence/TC-F08-02-date-range-filter.png) | — |
| `TC-F08-03` | 2026-12-27 | Nguyen Quang Huy | Pass | Selecting `Synthetic counselor` and clicking **View Report** filtered `New leads` from `7` to `5` (`New: 2`, `Contacted: 1`, `Enrolled: 1`). [Evidence](evidence/TC-F08-03-counselor-filter.png) | `BUG-F08-01` |
| `TC-F08-04` | 2026-12-27 | Nguyen Quang Huy | Pass | Selecting `Course = Synthetic Course` and `Class Status = Active` filtered `Class capacity & schedules` to active intakes of that course; `Registrations by course` filtered by date range and `Course`. [Evidence](evidence/TC-F08-04-course-status-filter.png) | — |
| `TC-F08-05` | 2026-12-27 | Nguyen Quang Huy | Pass | Signed in as Counselor (`tvv@demo.vn`): Counselor dropdown hidden; `New leads: 5` reflects only own leads; `NULL`-team and other-team leads excluded. [Evidence](evidence/TC-F08-05-counselor-dashboard.png) | `BUG-F08-01` |
| `TC-F08-06` | 2026-12-27 | Nguyen Quang Huy | Pass | Counselor viewed `My admissions performance` (own row only) and org-wide `Class capacity & schedules` (`DEMO-B2-EVE`, `DEMO-IELTS-EVE`, `DEMO-B2-WKD`, `DEMO-A1-WKD`) with zero student PII. [Evidence](evidence/TC-F08-06-counselor-class-capacity.png) | — |
| `TC-F08-07` | 2026-12-27 | Nguyen Quang Huy | Pass | Clicking **View Chart** rendered horizontal bar charts (`Counselor workload & outcomes` visualizes `Enrolled` count); button toggled to **View Table**. [Evidence](evidence/TC-F08-07-view-chart.png) | — |
| `TC-F08-08` | 2026-12-27 | Nguyen Quang Huy | Pass | Setting `From = 12/28/2026 > To = 12/01/2026` displayed inline error `"The start date must not be after the end date."` without sending invalid API call. [Evidence](evidence/TC-F08-08-invalid-date-range.png) | — |
| `TC-F08-09` | 2026-12-27 | Nguyen Quang Huy | Pass | Clearing `From` date and clicking **View Report** displayed `"Please select a start date."` inline. [Evidence](evidence/TC-F08-09-missing-start-date.png) | — |
| `TC-F08-10` | 2026-12-27 | Nguyen Quang Huy | Pass | Querying `01/01/2020 → 31/01/2020` rendered `0` KPIs (`New leads: 0`, `Active enrollments: 0`, `Conversion rate: 0%`) and `"No active registrations in this period."`. [Evidence](evidence/TC-F08-10-empty-period.png) | — |
| `TC-F08-11` | 2026-12-27 | Nguyen Quang Huy | Pass | Counselor querying `/api/dashboard/summary?counselorId=00000000-0000-0000-0000-000000000000` via DevTools received HTTP `403 Forbidden` (`FORBIDDEN`). [Evidence](evidence/TC-F08-11-counselor-forbidden-403.jpg) | — |
| `TC-F08-12` | 2026-12-27 | Nguyen Quang Huy | Pass | The [Counselor view after enrollment](evidence/TC-F08-12a-enrollment-sync.png) showed 1 converted student and 1 active enrollment. The [Manager view after cancellation](evidence/TC-F08-12b-cancellation-sync.png) showed 0 active enrollments. The screenshots use different roles. The focused dashboard integration test verified the enrollment and cancellation counts using the same Manager scope and confirmed that remaining seats changed from 9 back to 10. | — |

---

## 4. Defects Found & Fixed During F08 Verification
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

| Bug ID | Linked TC ID | Summary | Severity | Steps to Reproduce | Expected vs Actual | Owner | Status | Retest Date & Result |
|---|---|---|---|---|---|---|---|---|
| `BUG-F08-01` | `TC-F08-03`, `TC-F08-05` | Dashboard lead & task metrics filtered by `owner_id` only instead of team scope (`team_id`) and linked-lead scope | High | 1. Insert unassigned lead in Manager's team (`team_id = Team A, owner_id = NULL`) and `NULL`-team lead.<br>2. Query `GET /api/dashboard/summary` as Manager, Counselor, and Admin. | **Expected:** Manager includes ownerless Team A leads and excludes `NULL`-team/other-team leads; tasks linked to `NULL`-team/other-team leads are excluded.<br>**Actual:** Initial query omitted ownerless Team A leads and did not filter linked-lead tasks or Admin `NULL`-team leads. Fixed via `leadTeamReadScopeClause` and `taskLeadScope` in PR #75. | Nguyen Quang Huy | Verified | 2026-12-20 — Pass (`162/162` integration) |

## 5. Evidence review (2026-12-28)
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Assisted review for Le Duy Tai | Edited by: Assisted update

Matched all 12 execution IDs to the test cases and verified the 13 linked images. For TC-F08-11, the screenshot confirms HTTP 403 and `FORBIDDEN`. For TC-F08-12, the screenshots capture the dashboard at the two stages, and `src/backend/tests/integration/dashboard.test.js` verifies the capacity and counts in a consistent test scope. Both dashboard integration tests passed in the local 22-test focused run. The earlier 162-test runs remain historical results.
