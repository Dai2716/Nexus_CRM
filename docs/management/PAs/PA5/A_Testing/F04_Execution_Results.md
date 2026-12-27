# PA5 Functional Test Execution Results — F04/UC-002
Performed by: Lam Tuan Khanh (M3) | Reviewed by: Phan Le Thanh Nhan (M2) | Edited by: Lam Tuan Khanh

Final execution: Run 2 (final), 2026-12-25. Tester: Lam Tuan Khanh. Test cases: [F04_Test_Cases.md](F04_Test_Cases.md).

All 10 test cases passed on the final run. The observations below record the visible response and persisted outcome. The cross-team scope defect found during integration was fixed before this run; see [F04 Bug Report](F04_Bug_Report.md).

## 1. Feature Summary

| Feature / Use Case | Owner | Total Cases | Passed | Failed | Blocked | Pass Rate |
|---|---|---:|---:|---:|---:|---:|
| `F04/UC-002` Placement / Trial Results | Lam Tuan Khanh (M3) | 10 | 10 | 0 | 0 | 100% |

## 2. Detailed Execution Log

| Test Case ID | Test Date | Tester / Method | Result | Actual Result | Linked Bug ID |
|---|---|---|---|---|---|
| `TC-F04-01` | 2026-12-25 | Manual — final run | Pass | Result displayed the saved score, scale and recommended level; appointment showed completed. One result, timeline activity and audit entry were present; Lead stage/history stayed unchanged. | — |
| `TC-F04-02` | 2026-12-25 | Manual — final run | Pass | Blank score and blank recommended level each produced validation feedback. No result was added and the appointment remained scheduled after either attempt. | — |
| `TC-F04-03` | 2026-12-25 | Manual — final run | Pass | `abc`, `-1`, and `101` with maximum `100` were rejected. No result was saved and the appointment stayed scheduled. | — |
| `TC-F04-04` | 2026-12-25 | Manual — final run | Pass | Nonexistent appointment and appointment belonging to another Lead were rejected with not-found/scope-safe responses. Neither Lead nor appointment changed. | — |
| `TC-F04-05` | 2026-12-25 | Manual — final run | Pass | Cancelled appointment submission was rejected; appointment stayed cancelled and no result or related timeline/audit write appeared. | — |
| `TC-F04-06` | 2026-12-25 | Manual — final run | Pass | Second create returned `409 TRIAL_RESULT_EXISTS`; authorized edit updated the existing result to version 2. Appointment remained completed and only one result existed. | — |
| `TC-F04-07` | 2026-12-25 | Manual — final run | Pass | Future appointment submission was rejected as not eligible. Appointment stayed scheduled and no result was created. | — |
| `TC-F04-08` | 2026-12-25 | Manual — final run | Pass | Out-of-scope Counselor and cross-organization requests returned 404; Admin request returned 403. No protected result or write was exposed. | `BUG-F04-INT-001` (fixed before final run) |
| `TC-F04-09` | 2026-12-25 | Manual — final run | Pass | Stale version returned `409 STALE_TRIAL_RESULT_VERSION` and preserved current values. Injected audit and timeline failures returned 500 and rolled back result, appointment, timeline and audit writes. | — |
| `TC-F04-10` | 2026-12-25 | Manual — final run | Pass | Closing the form left no result and appointment unchanged. Saving afterward displayed the result while Lead stage/history remained unchanged. | — |

## 3. Retest Summary

The F04 scope defect found during integration is documented and linked to `TC-F04-08` in [F04 Bug Report](F04_Bug_Report.md). It was fixed and retested before the final run. All 10 cases passed on the final run.
