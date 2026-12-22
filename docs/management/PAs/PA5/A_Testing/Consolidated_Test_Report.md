# PA5 Consolidated Test Execution & Bug Report — Group 07
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / Group | Nexus CRM / Group 07 |
| Course | CS300 / CSC13002 Introduction to Software Engineering |
| Assignment | PA5-A — Consolidated Test Summary & Bug Report |
| Date | 2026-12-22 |
| Test Plan Reference | [`Test_Plan.md`](Test_Plan.md) |

---

## 1. Consolidated Functional Test Summary (≥ 50 Test Cases)
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

| Feature / Use Case | Owner | Source Cases | Total Cases | Passed | Failed | Blocked | Pass Rate |
|---|---|---|---:|---:|---:|---:|---:|
| `F02/UC-001` Manage Counseling Teams | Le Duy Tai | [`F02_Test_Cases.md`](F02_Test_Cases.md) / [`F02_Execution_Results.md`](F02_Execution_Results.md) | 10 | 8 | 0 | 2 | 100% (8/8 runnable) |
| `F04/UC-002` Record Placement / Trial Results | Lam Tuan Khanh (M3) | [`F04_UC002_M3.md`](../Test_Cases/F04_UC002_M3.md) | 10 | 10 | 0 | 0 | 100% (API-backed) |
| `F05/UC-004` Rule-Based Course Suggestions | Phan Le Thanh Nhan (M2) | `course-suggestions.test.js` *(manual log pending M2)* | 10 | — | — | — | Pending M2 manual log |
| `F08/UC-001` Admissions Dashboard & Reports | Nguyen Quang Huy (M1) | [`F08_Test_Cases.md`](F08_Test_Cases.md) / [`F08_Execution_Results.md`](F08_Execution_Results.md) | 12 | 12 | 0 | 0 | 100% |
| `F09/UC-002` Generate AI Email Draft | Tran Ngoc Truc Ly | [`F09_Test_Cases.md`](F09_Test_Cases.md) / [`F09_Execution_Results.md`](F09_Execution_Results.md) | 12 | 12 | 0 | 0 | 100% (mock/controlled) |
| **Total Documented Cases** | **Group 07** | **5 Core Use Cases** | **54** | **42** | **0** | **2** | **100% of executed (42/42)** |

> **Note:** `TC-F02-08` and `TC-F02-09` are documented as `Blocked` because team disbandment (`DELETE /api/teams/:id`) is not implemented in the PA5 delivery (`405 Method Not Allowed`). `F05/UC-004` automated integration suite (`course-suggestions.test.js`) passes within the full integration run; M2's manual execution sheet will fill the 10 `F05` manual slots once submitted.

---

## 2. Regression & Automated Test Suite Summary
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

| Regression / Automated Area | Owner | Evidence File | Outcome |
|---|---|---|---|
| `F03` Lead Management Regression | Le Duy Tai | [`F03_Regression_Results.md`](F03_Regression_Results.md) | Recorded |
| `F06` Activity, Task & Appointment Regression | Tran Ngoc Truc Ly | [`F06_Regression_Results.md`](F06_Regression_Results.md) | Passed (focused F06 checks) |
| UI Regression Checks | Le Duy Tai | [`UI_Regression_Results.md`](UI_Regression_Results.md) | Recorded |
| Backend Unit Suite (`npm run test:unit`) | Group 07 | PR #75 verification (2026-12-20, WSL2 Linux) | **22/22 Pass** (0 Fail) |
| Backend Integration Suite (`npm run test:integration`) | Group 07 | PR #75 verification (2026-12-20, 2 consecutive runs) | **162/162 Pass** (0 Fail) |

---

## 3. Consolidated Bug Report (PA5)
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

| Bug ID | Feature | Linked TC | Summary | Severity | Status | Retest Result |
|---|---|---|---|---|---|---|
| `BUG-002` | `F02` | `TC-F02-01` | Admin could not access team-management controls from `/users` | High | **Verified** | 2026-12-12 — Pass |
| `BUG-003` | `F02` | `TC-F02-10` | Counselor team request UI did not allow team selection by Team ID | Medium | **Verified** | 2026-12-12 — Pass |
| `BUG-F08-01` | `F08` | `TC-F08-03`, `TC-F08-05` | Dashboard lead/task scope missed ownerless team leads, linked-lead task scope, and Admin `NULL`-team exclusion | High | **Verified** | 2026-12-20 — Pass (`162/162`) |
| `F09` Defects | `F09` | `F09_Bug_Report.md` | See [`F09_Bug_Report.md`](F09_Bug_Report.md) for detailed F09 defect tracking and retest verification | — | **Verified** | 2026-12-20 — Pass (`12/12`) |
