# PA5 Manual Regression Results — F03 Lead Management

Execution dates: `2026-12-12` and `2026-12-28`

## Result

**Pass for the two recorded manual flows:** same-team Lead visibility and reassignment, and cross-team handover through approval.

## Counselor Lead visibility and reassignment

**Actors and records:** Counselor `Synthetic counselor` and Manager of `Synthetic Team A`; Lead `Nguyen Minh An`.

1. `Synthetic counselor`, a member of `Synthetic Team A`, opened the Lead list. The list loaded successfully.
2. The Counselor opened `Nguyen Minh An`'s Lead detail. The displayed owner and team were correct: `Synthetic counselor` and `Synthetic Team A`.
3. The edit form opened. A note was changed and then restored to its original content.
4. The Manager in the same team could view the Lead and reassign it to `Synthetic counselor 2`.
5. `Synthetic counselor 2` saw the Lead after the reassignment.
6. After the Lead was returned to `Synthetic counselor`, `Synthetic counselor 2` refreshed the list and no longer saw the Lead.

## Cross-team Lead handover through approval (2026-12-28)

**Result:** Pass for the approval flow in [FR-038](../../../../../src/specs/006-pa3-lead-management/spec.md#pa5-cross-team-lead-handover), using the synthetic Lead `QA Prospect Alpha 06`, from `QA Team Alpha` to `QA Team Beta`.

| Step | Observed result | Evidence |
|---|---|---|
| 1. Choose the destination | QA Manager Alpha opened the Lead and selected QA Team Beta. The assignment still showed QA Counselor Alpha Two and QA Team Alpha. | [Request form](evidence/F03-cross-team-handover-request.png) |
| 2. Submit the request | The page confirmed the request was pending until the destination Manager approved. It still showed the source team and Counselor. | [Pending confirmation](evidence/F03-cross-team-handover-pending.png) |
| 3. Open the destination inbox | QA Manager Beta saw the same Lead ID, stage, source and destination teams, requester, and submission time. The row displayed no Lead name or contact details. | [Destination inbox](evidence/F03-cross-team-handover-inbox.png) |
| 4. Approve and verify assignment | QA Manager Beta selected QA Counselor Beta One and approved the request. The Lead appeared in QA Manager Beta's list with the new Counselor and stayed at stage `Mới`. | [Destination Lead list after approval](evidence/F03-cross-team-handover-approved.png) |

The owner had previously reported a successful cross-team handover on `2026-12-25`. The table records the follow-up flow with screenshots.

## Coverage limits

The screenshots cover the approval flow. They do not independently verify source access after approval, rejection or repeated decisions, transfer of related tasks and appointments, or audit and rollback behavior. The repository records separate integration runs covering those behaviors in the [F03 verification notes](../../../../../src/specs/006-pa3-lead-management/quickstart.md#latest-overall-harness-run--2026-12-18-t060-handover-visibility). This report records only the two manual flows above.
