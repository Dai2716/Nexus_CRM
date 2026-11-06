# Use-Case Specification: UC-002 — Manage Follow-up Tasks & Overdue Items
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F06 — Activity & Task Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-033 — Follow-up tasks and overdue handling |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This use case lets a Counselor create follow-up tasks for leads, set a due date and priority, and track progress. The system flags pending tasks whose `deadline < now` as overdue and lets the Counselor reschedule or complete them, with an audit trail.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. The staff member is signed in with a valid session (F01/UC-002 — Log In).
2. The target Lead is active and within the user’s access scope (`DEC-02`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The Counselor needs to schedule a follow-up call or opens the task list to handle overdue tasks.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** On Lead Details, selects **+ Create Follow-up Task** [UI-01].
2. **System:** Displays the **Follow-up Task** modal and defaults the assignee to the current Counselor [UI-01].
3. **Actor:** Enters a task title, selects priority (High/Medium/Low), sets the due date and time, and enters instructions [UI-01].
4. **System:** Validates that the deadline is in the future (`deadline > now`).
5. **System:** Saves the task with status `PENDING` and displays it in the **Tasks** list in the right-hand panel of Lead Details [UI-01]. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Handle and reschedule an overdue task
- **Branch point:** When the task list is viewed or tasks are checked periodically
1. **System:** Detects a task with `status == PENDING` and `deadline < now`, marks it `OVERDUE` for display, and shows a red alert.
2. **Actor:** Selects the overdue task to open its handling dialog.
3. **System:** Displays the **Overdue Task Alert** dialog with the lateness and task details [UI-02].
4. **Actor:** Chooses **Reschedule** and enters a future deadline, or enters an outcome and selects **Mark as Complete**.
5. **System:** Updates the deadline or status to `COMPLETED`, then records the change in the timeline and audit log.
- **Resolution:** The alternative flow ends successfully.

### 6.2 Invalid deadline in the past
- **Branch point:** Step 4 of the basic flow
1. **System:** Detects that the entered deadline is earlier than or equal to the current system time.
2. **System:** Displays: *“The task deadline must be in the future.”*
3. **Actor:** Selects a valid future date and time.
- **Resolution:** Return to Step 3 of the basic flow.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- The task is securely stored, appears in the Counselor’s task list, and triggers an alert as its due time approaches.
- Rescheduling or completing an overdue task is recorded in the audit log.

### Minimal guarantee / failure outcome
- The task remains unchanged if a database connection error occurs.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Time and task invariants (`DEC-09`):** Use the `Asia/Ho_Chi_Minh` (GMT+7) time zone. A task is overdue if and only if `deadline < now` and `status != COMPLETED`. A completed task may be reopened if the customer makes a new request.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validate the active session; this is not a formal `include`. |
| System behavior | Task creation / completion | F06/UC-001 — Log Lead Interaction & Timeline | Timeline updates are part of the task flow; they are not a separate `extend` use case. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Create Follow-up Task dialog | Basic Flow Steps 1, 2, 3, 5 | [Open PNG](../Prototypes/F06/UC-002/UI-01_Create-Follow-Up-Task.png) | [PNG preview](../Prototypes/F06/UC-002/UI-01_Create-Follow-Up-Task.png) |
| **UI-02** | Overdue Task Alert and Reschedule dialog | Alternative Flow 6.1 | [Open PNG](../Prototypes/F06/UC-002/UI-02_Overdue-Task-Alert-And-Extension.png) | [PNG preview](../Prototypes/F06/UC-002/UI-02_Overdue-Task-Alert-And-Extension.png) |

![UI-01 — Create Follow-up Task dialog](../Prototypes/F06/UC-002/UI-01_Create-Follow-Up-Task.png)

![UI-02 — Overdue Task Alert and Reschedule dialog](../Prototypes/F06/UC-002/UI-02_Overdue-Task-Alert-And-Extension.png)

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Follow-up Task** | A reminder task that prompts a Counselor to contact a lead or handle the lead’s record by a specified time. |
