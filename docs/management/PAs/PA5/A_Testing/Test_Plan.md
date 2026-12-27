# PA5 Test Plan — Nexus CRM (Group 07)
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

| Field | Value |
|---|---|
| Project | Nexus CRM (Edu CRM) |
| Course | CS300 / CSC13002 Introduction to Software Engineering |
| Group | Group 07 |
| Assignment | PA5 — Final Integration, Testing & Delivery |
| Version / Date | 1.1 / 2026-12-28 |
| Status | Assisted review completed for the assigned reviewer |

## 1. Objectives and Scope
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

This Test Plan defines the testing strategy, scope, environment, schedule, responsibilities, and acceptance criteria for **PA5** of Nexus CRM. The goal is to verify that all nine functional groups (`F01–F09`) work end-to-end on the integrated build, enforce server-side role-based access control and team-scope isolation for **Guest, Administrator, Manager, and Counselor** workflows, and satisfy the course requirement of **at least 50 documented test cases** across at least five core use cases.

### 1.1 In-Scope Functional Groups
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

- **Core Manual Test Suite (≥ 50 Test Cases):**
  - `F02/UC-001` — Manage Counseling Teams (10+ cases)
  - `F04/UC-002` — Record Placement / Trial Results (10+ cases)
  - `F05/UC-004` — Generate Rule-Based Course Suggestions (10+ cases)
  - `F08/UC-001` — View Admissions Dashboard and Reports (10+ cases)
  - `F09/UC-002` — Generate AI Email Draft (10+ cases)
- **Regression & Automated Integration Suite:**
  - `F01` (Authentication & Account Management), `F03` (Lead Management & Handover), `F06` (Interactions, Follow-up Tasks, Appointments), `F07` (Lead Conversion, Class Enrollment, Manager-only Cancellation).

### 1.2 Out of Scope
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

- Automated email delivery (SMTP), payment processing, student/guardian self-service login, custom pipeline stages, and CSV/XLSX bulk import (excluded per Vision v1.5).

## 2. Test Strategy and Types
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

1. **Automated Unit & Integration Testing:** Executed via `node --test` (`npm test`, `npm run test:integration`) against an isolated PostgreSQL 16 test database (`*_test`) to verify database transactions, row locking, RBAC (`403`/`404`), and API contracts.
2. **Manual End-to-End Functional Testing:** Executed through the React web UI (`1280×720` and `1920×1080` viewports) against synthetic demo data in a disposable local development database. Apply migrations before seeding. From `src/backend`, run `npm run db:seed:reset` only with `ALLOW_DEMO_SEED=true` and `ALLOW_DEMO_SEED_IN_EXISTING_ORG=true`, and only on that disposable development database. The reset removes verified demo fixture leads and their stage/assignment history; related child records may also be removed by database cascade rules, while demo accounts are preserved. Never run seed/reset against production or a shared database. Keep automated integration tests on a separately provisioned, explicitly marked `*_test` database or the isolated Docker test harness; never point them at the Compose development database.
3. **Regression Testing:** Re-verify the `F03`, `F06`, and `F07` core flows after final branch integration. Retest affected cases after each fix and record the scope of the run.

## 3. Test Environment and Tools
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

| Component | Configuration |
|---|---|
| Operating System & Browser | Windows 10/11 and macOS, Google Chrome / Microsoft Edge |
| Frontend Runtime | React 18.3 + Vite 5.3 (`http://localhost:5173`) |
| Backend Runtime | Node.js 22+ + Express 4.19 (`http://localhost:4000`) |
| Database | PostgreSQL 16 with the versioned migrations in `src/backend/src/db/migrations` |
| Test Runner | Node.js built-in test runner (`tests/run.js unit` and `tests/run.js integration`) |
| Tracking & Documentation | Jira Board, Git/GitHub PRs, Markdown + PDF test reports |

## 4. Roles, Responsibilities, and Schedule
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

| Member | Primary Test Ownership | Reviewer | Minimum Cases | Target Milestone |
|---|---|---|---:|---|
| **Le Duy Tai** | `F02/UC-001` — Manage Counseling Teams + `F03` regression | Tran Ngoc Truc Ly | 10 | Design D7 / Execute D12 |
| **Nguyen Quang Huy (M1)** | Test Plan, Templates, Consolidated Results + `F08/UC-001` Admissions Dashboard | Le Duy Tai | 10 | Plan D3 / Design D7 / Execute D12 |
| **Phan Le Thanh Nhan (M2)** | `F05/UC-004` — Rule-Based Course Suggestions + `F07` regression | Khanh (M3) | 10 | Design D7 / Execute D12 |
| **Lam Tuan Khanh (M3)** | `F04/UC-002` — Record Placement / Trial Results + `F06` appointment integration | Phan Le Thanh Nhan (M2) | 10 | Design D7 / Execute D12 |
| **Tran Ngoc Truc Ly** | `F09/UC-002` — Generate AI Email Draft + `F06` regression | Nguyen Quang Huy (M1) | 10 | Design D7 / Execute D12 |

## 5. Entry and Exit Criteria
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

### 5.1 Entry Criteria
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

- All feature branches (`F01–F09`) are merged into the integrated branch (`D9`).
- Database migrations run cleanly and demo seed data loads without errors.
- All 50+ test cases are peer-reviewed against the latest Use Case specifications.

### 5.2 Exit Criteria
Performed by: Nguyen Quang Huy | Reviewed by: Assisted review for Le Duy Tai | Edited by: Nguyen Quang Huy, assisted update

- 100% of the ≥ 50 planned test cases have been executed and logged with actual results.
- All **Critical** and **High** severity defects are fixed, retested, and marked `Verified`.
- Record the result of each automated suite used as evidence, including its date, environment, and any skips or failures. Keep focused retest results separate from full suite results.
- Consolidated Execution Summary and Bug Report are reviewed by Le Duy Tai and Tran Ngoc Truc Ly.

The review checked scope, case counts, entry and exit criteria, and the link from the plan to the five use-case execution logs in the [consolidated report](Consolidated_Test_Report.md). Final integrated product approval is recorded separately from the document review.
