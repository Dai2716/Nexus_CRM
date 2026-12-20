# PA5 Bug Report — F09/UC-002

Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Tran Ngoc Truc Ly
Report date: 2026-12-20. Feature: F09/UC-002 - AI Email Draft Assistant.

No unresolved F09 defect was observed in the executed mock/controlled cases. The later Gemini live smoke check (verification section 9) found no defect; neither result certifies live-provider
content quality or replace peer review. Safe provider failures intentionally injected by tests are expected test
outcomes, not product bugs. Historical stored drafts were preserved.

## 1. Bug Report

| Bug ID | Linked TC ID | Summary | Severity | Steps to Reproduce | Expected vs Actual | Owner | Status | Retest Date & Result |
|---|---|---|---|---|---|---|---|---|
| `BUG-F09-INT-001` | — (integration check) | Unresolved merge markers in the F05 dependency | High | 1. Open the pre-fix merged F05 course-suggestion service.<br>2. Inspect unresolved conflict markers and scope imports.<br>3. Load the backend or run its JavaScript syntax check. | **Expected:** Backend loads with the shared transaction-aware F05 primitive and current Lead team policy.<br>**Actual:** Inspect merged course-suggestion.service.js: committed Git conflict markers and the incompatible old/new scope implementations remained in the service imported by F09. | Tran Ngoc Truc Ly | Verified | 2026-12-20 — Pass. Removed markers, retained loadCourseSuggestions and leadTeamReadScopeClause. JavaScript checks, backend unit tests and F09/F05 integration passed. Verified. |
| `BUG-F09-INT-002` | — (build check) | Courses route references a missing export | Medium | 1. On the pre-fix checkout, run the frontend production build.<br>2. Inspect the missing Courses export warning from App.jsx. | **Expected:** Existing /courses route resolves to its implemented component after the router migration.<br>**Actual:** Frontend build reported that Courses was not exported by pages.jsx while App referenced P.Courses. | Tran Ngoc Truc Ly | Verified | 2026-12-20 — Pass. Import default Courses from pages/Courses.jsx; use it in the preserved route. Production build completed without that missing-export warning. Verified within build/source scope. |
| `BUG-F09-INT-003` | `TC-F09-07` (related timeout acceptance; found by API regression) | Database budget timeout reported as unavailable | Medium | 1. Hold the per-user quota advisory lock in the isolated test database.<br>2. Submit generation with a bounded deadline through the internal test dependency.<br>3. Let the DB statement/lock budget end before the outer JavaScript timer.<br>4. Inspect the response code and reservation/provider state. | **Expected:** Request-budget exhaustion returns 504 PROVIDER_TIMEOUT, no dispatch and no late reservation.<br>**Actual:** Under a held quota advisory lock, a DB-side statement/lock timer could finish slightly before the outer JavaScript deadline; the first clean full run returned 503 where the quota-deadline test expected 504. | Tran Ngoc Truc Ly | Verified | 2026-12-20 — Pass. Map PostgreSQL lock/statement and client read-budget errors to the timeout envelope. Retained HTTP 504 assertions and added an early DB-timer assertion. After correction unit 125/125 and focused integration 70/70 passed. Verified within automated scope. |

## 2. Retest and Coverage Notes


Test-fixture corrections: the initial quota-migration synthetic password was changed to satisfy the existing
bcrypt constraint. Generation fixtures were corrected to supply the complete provider message envelope and
required appointment created_by/ends_at fields. Assertions and database constraints were retained. Subsequent
focused tests passed; no fixture correction is represented as an application bug fix.

Environment incident: Docker stopped temporary databases during one final regression attempt. That attempt
was not counted as passing; the final verification record distinguishes environment failures from functional
results. A separate command with an incorrect metadata path also failed database authentication before fixture
operations; it was corrected by validating the absolute manifest path and database identity before rerunning.

Full-suite failures outside F09, if present, are listed in the current [verification record](../../../../../src/specs/013-pa5-ai-email-draft/verification.md).
No unrelated auth/dashboard expectations were weakened to obtain a passing F09 result.

Final full regression after BUG-F09-INT-003 correction: 200/201, with every F09 case passing. The sole remaining failure is F08 dashboard fixture intake creation (400 versus 201; required schedule_slots omitted). The earlier auth-password failure did not recur. No F09 defect remains open in the executed scope.
