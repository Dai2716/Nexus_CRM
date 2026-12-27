# PA5 Bug Report — F04/UC-002

Performed by: Lam Tuan Khanh (M3) | Reviewed by: Phan Le Thanh Nhan (M2) | Edited by: Lam Tuan Khanh

Report date: 2026-12-25. Feature: F04/UC-002 — Placement / Trial Results.

## Bug Report

| Bug ID | Linked TC ID | Summary | Severity | Steps to Reproduce | Expected vs Actual | Owner | Status | Retest Date & Result |
|---|---|---|---|---|---|---|---|---|
| `BUG-F04-INT-001` | `TC-F04-08` | Trial-result write used owner scope and could bypass the shared Lead team-scope policy | High | 1. Use an isolated test organization with a Lead outside the Counselor's team or with no team. 2. Sign in as a Counselor who does not own an in-scope Lead. 3. Submit an otherwise valid placement/trial result for that Lead's appointment. 4. Inspect the response and result, appointment, timeline, and audit records. | **Expected:** Server denies/hides the out-of-scope Lead and creates no result or related writes. **Actual before fix:** F04 trial-result checks used owner-based scope while other Lead workflows used team scope, so the endpoint did not consistently enforce the shared team-scope boundary. | Lam Tuan Khanh (M3) | Verified | 2026-12-25 — Pass. Updated trial-result authorization to use `leadTeamReadScopeClause`. Out-of-scope and cross-organization requests returned 404; Admin returned 403. The NULL-team Lead remained unchanged with no result, activity, or audit row. |

## Retest Summary

The defect was found during the 2026-12-21 team-scope regression and corrected before the 2026-12-25 final F04 run. `TC-F04-08` passed on the final run. Supporting regression evidence is recorded in [F06 Regression Results](F06_Regression_Results.md); the F04 final execution log is in [F04 Execution Results](F04_Execution_Results.md).
