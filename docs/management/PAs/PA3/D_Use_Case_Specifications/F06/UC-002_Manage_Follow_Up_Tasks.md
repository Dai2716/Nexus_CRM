# Use-Case Specification: UC-002 — Manage Follow-up Tasks & Overdue Items
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F06 — Activity & Task Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-033 — Follow-up tasks and overdue handling |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case lets a Counselor create follow-up tasks for leads, set a due date and priority, and track progress. The system flags tasks whose status is `todo` and whose `due_at < now` as overdue and lets the Counselor reschedule or complete them, with an audit trail.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The staff member is signed in with a valid session (F01/UC-002 — Log In).
2. The target Lead is active and within the user’s access scope (`DEC-02`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The Counselor needs to schedule a follow-up call or opens the task list to handle overdue tasks.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** On Lead Details, selects **+ Create Follow-up Task** [UI-01].
2. **System:** Displays the **Follow-up Task** modal and sets the assignee to the current Lead owner (the current user when that user is the owning Counselor). A Manager creates a task only for an assigned Lead and its current active Counselor; an unassigned Lead must first be assigned through F03/UC-008 [UI-01].
3. **Actor:** Enters a task title, selects priority (High/Medium/Low), sets the due date and time, and enters instructions [UI-01].
4. **System:** Validates the non-empty title, supported priority and a future deadline (`deadline > now`), and rechecks the task assignee against the current Lead owner.
5. **System:** Saves the task with status `todo` and displays it in the **Tasks** list in the right-hand panel of Lead Details [UI-01]. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Handle and reschedule an overdue task
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** When the task list is viewed or tasks are checked periodically
1. **System:** Detects a task with `status = todo` and `due_at < now`, derives the `Overdue` display flag without changing the stored status, and shows a red alert.
2. **Actor:** Selects the overdue task to open its handling dialog.
3. **System:** Displays the **Overdue Task Alert** dialog with the lateness and task details [UI-02].
4. **Actor:** Chooses **Reschedule** and enters a future deadline, or enters an outcome and selects **Mark as Complete**.
5. **System:** Updates the deadline or status to `done`, then records the change in the timeline and audit log.
- **Resolution:** The alternative flow ends successfully.

### 6.2 Closed, cancelled, or completed task past its deadline
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** When the task list is viewed or checked periodically.
1. **System:** Detects that the task is `closed`, `cancelled`, or `done`, even though its deadline has passed.
2. **System:** Does not mark it overdue and keeps its lifecycle status unchanged.
- **Resolution:** Continue displaying the task in its applicable history or closed-task view.

### 6.3 Invalid deadline in the past
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** Step 4 of the basic flow
1. **System:** Detects that the entered deadline is earlier than or equal to the current system time.
2. **System:** Displays: *“The task deadline must be in the future.”*
3. **Actor:** Selects a valid future date and time.
- **Resolution:** Return to Step 3 of the basic flow.

### 6.4 Missing task title or invalid priority
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

At validation, require a non-empty trimmed title and one supported priority: High, Medium or Low. Highlight invalid fields, preserve input and save nothing until corrected.

### 6.5 Session scope or task changed
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before a task write, recheck the active session, writable Lead scope and current task version/status. Deny former-owner or out-of-scope access. Reject stale completion or rescheduling and reload before retrying.

### 6.6 Task timeline or audit save fails
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Save the task mutation and required timeline/audit records in one transaction. On failure roll back all writes, preserve unsent input and show a retryable error.

### 6.7 User cancels task changes
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before confirmation close the form. No new task, reschedule or status change is saved.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The task is securely stored, appears in the Counselor’s task list, and triggers an alert as its due time approaches.
- Rescheduling or completing an overdue task is recorded in the audit log.

### Minimal guarantee / failure outcome
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The task remains unchanged if a database connection error occurs.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Time and task invariants (`DEC-09`):** Use the `Asia/Ho_Chi_Minh` (GMT+7) time zone. A task is overdue only when its stored status is `todo` and `due_at < now`. The `doing` status is in progress and is not classified as overdue by this rule. Closed, cancelled, and completed tasks are never overdue, even when their due time has passed. The **Overdue** label is derived for display and does not replace the stored task status. A completed task may be reopened only through an explicit new follow-up action.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validate the active session; this is not a formal `include`. |
| System behavior | Task creation / completion | F06/UC-001 — Log Lead Interaction & Timeline | Timeline updates are part of the task flow; they are not a separate `extend` use case. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Create Follow-up Task dialog | Basic Flow Steps 1, 2, 3, 5 | [Open PNG](../Prototypes/F06/UC-002/UI-01_Create-Follow-Up-Task.png) | [PNG preview](../Prototypes/F06/UC-002/UI-01_Create-Follow-Up-Task.png) |
| **UI-02** | Overdue Task Alert and Reschedule dialog | Alternative Flow 6.1 | [Open PNG](../Prototypes/F06/UC-002/UI-02_Overdue-Task-Alert-And-Extension.png) | [PNG preview](../Prototypes/F06/UC-002/UI-02_Overdue-Task-Alert-And-Extension.png) |

![UI-01 — Create Follow-up Task dialog](../Prototypes/F06/UC-002/UI-01_Create-Follow-Up-Task.png)

![UI-02 — Overdue Task Alert and Reschedule dialog](../Prototypes/F06/UC-002/UI-02_Overdue-Task-Alert-And-Extension.png)

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term / question | Definition / owner / status |
|---|---|
| **Follow-up Task** | A reminder task that prompts a Counselor to contact a lead or handle the lead’s record by a specified time. |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 6.1 Handle and reschedule an overdue task
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-002/UI-ALT-01.svg)

![6.1 Handle and reschedule an overdue task](../Prototypes/F06/UC-002/UI-ALT-01.png)

### 6.2 Closed, cancelled, or completed task past its deadline
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-002/UI-ALT-02.svg)

![6.2 Closed, cancelled, or completed task past its deadline](../Prototypes/F06/UC-002/UI-ALT-02.png)

### 6.3 Invalid deadline in the past
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-002/UI-ALT-03.svg)

![6.3 Invalid deadline in the past](../Prototypes/F06/UC-002/UI-ALT-03.png)

### 6.4 Missing task title or invalid priority
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-002/UI-ALT-04.svg)

![6.4 Missing task title or invalid priority](../Prototypes/F06/UC-002/UI-ALT-04.png)

### 6.5 Session scope or task changed
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-002/UI-ALT-05.svg)

![6.5 Session scope or task changed](../Prototypes/F06/UC-002/UI-ALT-05.png)

### 6.6 Task timeline or audit save fails
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-002/UI-ALT-06.svg)

![6.6 Task timeline or audit save fails](../Prototypes/F06/UC-002/UI-ALT-06.png)

### 6.7 User cancels task changes
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-002/UI-ALT-07.svg)

![6.7 User cancels task changes](../Prototypes/F06/UC-002/UI-ALT-07.png)

