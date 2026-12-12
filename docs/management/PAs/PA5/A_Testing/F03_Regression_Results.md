# PA5 Manual Regression Results — F03 Lead Management

Execution date: `2026-12-12`

## Result

**Pass — one manual regression flow completed.**

## Counselor Lead visibility and reassignment

**Actors and records:** Counselor `Synthetic counselor` and Manager of `Synthetic Team A`; Lead `Nguyen Minh An`.

1. `Synthetic counselor`, a member of `Synthetic Team A`, opened the Lead list. The list loaded successfully.
2. The Counselor opened `Nguyen Minh An`'s Lead detail. The displayed owner and team were correct: `Synthetic counselor` and `Synthetic Team A`.
3. The edit form opened. A note was changed and then restored to its original content.
4. The Manager in the same team could view the Lead and reassign it to `Synthetic counselor 2`.
5. `Synthetic counselor 2` saw the Lead after the reassignment.
6. After the Lead was returned to `Synthetic counselor`, `Synthetic counselor 2` refreshed the list and no longer saw the Lead.

## Coverage limits

This result records only the manual regression flow above. It does not represent full F03 coverage. Cross-team handover was not tested because team `test 2` in the same organization currently has no assigned Manager or Counselor. The Pass result above applies only to the handover flow within the same team.
