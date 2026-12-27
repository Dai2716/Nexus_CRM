# PA5 Testing Templates — Test Case, Execution Results, and Bug Report
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai | Edited by: Nguyen Quang Huy

This document provides the standardized Markdown templates for all Group 07 members to record PA5 test cases, execution logs, and defect reports consistently.

---

## 1. Test Case Template
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai | Edited by: Nguyen Quang Huy

Copy the table below for each test case (minimum 10 cases per assigned Use Case):

| Field | Value |
|---|---|
| **Test Case ID** | `TC-<Feature>-<NN>` (e.g., `TC-F08-01`) |
| **Test Case Name** | Concise descriptive title |
| **Related Use Case / FR** | e.g., `F08/UC-001` (`FR-038`) |
| **Priority** | High / Medium / Low |
| **Preconditions** | Required user role, session state, and seed/initial data |
| **Input Data** | Exact values entered into forms, filters, or API requests |
| **Test Steps** | 1. Step one...<br>2. Step two...<br>3. Step three... |
| **Expected Result** | Observable UI state, status code, and database/audit outcome |

---

## 2. Test Execution Results Template
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai | Edited by: Nguyen Quang Huy

### 2.1 Feature Summary Table
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai | Edited by: Nguyen Quang Huy

| Feature / Use Case | Owner | Total Cases | Passed | Failed | Blocked | Pass Rate |
|---|---|---:|---:|---:|---:|---:|
| `F02/UC-001` Manage Counseling Teams | Le Duy Tai | 10 | 0 | 0 | 0 | 0% |
| `F04/UC-002` Placement / Trial Results | Lam Tuan Khanh (M3) | 10 | 10 | 0 | 0 | 100% |
| `F05/UC-004` Course Suggestions | M2 | 10 | 0 | 0 | 0 | 0% |
| `F08/UC-001` Admissions Dashboard | M1 (Nguyen Quang Huy) | 10 | 0 | 0 | 0 | 0% |
| `F09/UC-002` AI Email Draft | Tran Ngoc Truc Ly | 12 | 12 | 0 | 0 | 100% |
| **Total** | **Group 07** | **52** | **12** | **0** | **0** | **23%** |

### 2.2 Detailed Execution Log
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai | Edited by: Nguyen Quang Huy

| Test Case ID | Test Date | Tester | Result (`Pass`/`Fail`) | Actual Result | Linked Bug ID |
|---|---|---|---|---|---|
| `TC-F08-01` | YYYY-MM-DD | Name | Pass / Fail | Brief observation | `—` or `BUG-001` |

---

## 3. Bug Report Template
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai | Edited by: Nguyen Quang Huy

Every `Fail` in the Execution Log must link to at least one Bug Report entry below:

| Bug ID | Linked TC ID | Summary | Severity | Steps to Reproduce | Expected vs Actual | Owner | Status | Retest Date & Result |
|---|---|---|---|---|---|---|---|---|
| `BUG-001` | `TC-F08-01` | Short description | Critical / High / Medium / Low | 1. ...<br>2. ... | **Expected:** ...<br>**Actual:** ... | Name | Open / Fixed / Verified | YYYY-MM-DD — Pass |
