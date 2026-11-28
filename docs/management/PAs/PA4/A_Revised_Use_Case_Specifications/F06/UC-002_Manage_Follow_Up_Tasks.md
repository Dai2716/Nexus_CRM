# Use-Case Specification: UC-002 — Manage Follow-up Tasks & Overdue Items
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

**PA3 baseline** — Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F06 — Activity & Task Management |
| Version / date | PA4 revision / 2026-11-28 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-033 — Follow-up tasks and overdue handling |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

This use case lets a Counselor create follow-up tasks for leads, set a due date and priority, and track progress. The system flags tasks whose status is `todo` and whose `due_at < now` as overdue and lets the Counselor reschedule or complete them, with an audit trail.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. The staff member is signed in with a valid session (F01/UC-002 — Log In).
2. The target Lead is active and within the user’s access scope (`DEC-02`). For task creation, its current owner must be an active Counselor.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

The Counselor needs to schedule a follow-up call or opens the task list to handle overdue tasks.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. **Actor:** On Lead Details, selects **+ Create Follow-up Task**.
2. **System:** Displays the **Follow-up Task** modal and sets the assignee to the current Lead owner (the current user when that user is the owning Counselor). A Manager creates a task only for an assigned Lead and its current active Counselor; an unassigned Lead must first be assigned through F03/UC-008.
3. **Actor:** Enters a task title, selects priority (High/Medium/Low), sets the due date and time, and enters instructions.
4. **System:** Validates the non-empty title, supported priority and a future deadline (`deadline > now`), and rechecks the task assignee against the current Lead owner.
5. **System:** Saves the task with status `todo` and displays it in the **Tasks** list in the right-hand panel of Lead Details. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### 6.1 Handle and reschedule an overdue task
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** When the task list is viewed or tasks are checked periodically
1. **System:** Detects a task with `status = todo` and `due_at < now`, derives the `Overdue` display flag without changing the stored status, and shows a red alert.
2. **Actor:** Selects the overdue task to open its handling dialog.
3. **System:** Displays the **Overdue Task Alert** dialog with the lateness and task details.
4. **Actor:** Chooses **Reschedule** and enters a future deadline, or enters an outcome and selects **Mark as Complete**.
5. **System:** Updates the deadline or status to `done`, then records the change in the timeline and audit log.
- **Resolution:** The alternative flow ends successfully.

### 6.2 Closed, cancelled, or completed task past its deadline
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** When the task list is viewed or checked periodically.
1. **System:** Detects that the task is `closed`, `cancelled`, or `done`, even though its deadline has passed.
2. **System:** Does not mark it overdue and keeps its lifecycle status unchanged.
- **Resolution:** Continue displaying the task in its applicable history or closed-task view.

### 6.3 Invalid deadline in the past
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 4 of the basic flow
1. **System:** Detects that the entered deadline is earlier than or equal to the current system time.
2. **System:** Displays: *“The task deadline must be in the future.”*
3. **Actor:** Selects a valid future date and time.
- **Resolution:** Return to Step 3 of the basic flow.

### 6.4 Missing task title or invalid priority
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 4 of the basic flow
1. **System:** Detects that the task title is empty/whitespace or the selected priority is invalid.
2. **System:** Highlights the invalid field and displays: *“Task title is required and priority must be selected (High, Medium, or Low).”*
3. **Actor:** Corrects the title or selects an eligible priority, then selects **Save Task** again.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.5 Session scope or task changed concurrently
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 4 or Step 5 of the basic flow, or Step 5 of Alternative Flow 6.1
1. **System:** Detects that the user's session has expired, the lead was reassigned, or the task was concurrently updated by another session.
2. **System:** Rejects the operation with a concurrency/authorization warning: *“The task or lead assignment has changed. Please refresh the page before proceeding.”*
3. **Actor:** Refreshes the task list to view the latest state.
- **Resolution:** The use case ends.

### 6.6 Task timeline or audit save fails
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 5 of the basic flow or Step 5 of Alternative Flow 6.1
1. **System:** Fails to persist the task record, timeline event, or audit log due to a database transaction error.
2. **System:** Rolls back all transactional writes, preserves entered form values, and displays: *“An error occurred while saving the task. Please retry.”*
3. **Actor:** Re-submits the form to retry.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.7 User cancels task changes
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 3 of the basic flow or Step 4 of Alternative Flow 6.1
1. **Actor:** Selects **Cancel** or closes the task dialog without confirming.
2. **System:** Discards all unsaved entries and closes the modal dialog without modifying existing tasks or timeline events.
- **Resolution:** The use case ends.

### 6.8 Cancel an existing task
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

An authorized caller can send `DELETE /api/tasks/:id` within task scope. The API keeps the row and sets its status to `cancelled`, with a Lead timeline entry and a `task.cancel` audit event committed in the same transaction. It rejects cancellation when the task is already `done`, `closed`, or `cancelled`.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- The task is securely stored, appears in the Counselor’s task list, and triggers an alert as its due time approaches.
- Rescheduling or completing an overdue task is recorded in the audit log.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- The task remains unchanged if a database connection error occurs.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Time and task invariants (`DEC-09`):** The baseline requires `Asia/Ho_Chi_Minh` (GMT+7). The current create/reschedule forms and Tasks list use the browser time zone. This implementation gap affects users outside GMT+7. A task is overdue only when its stored status is `todo` and `due_at < now`. The `doing` status is in progress and is not classified as overdue by this rule. Closed, cancelled, and completed tasks are never overdue, even when their due time has passed. The **Overdue** label is derived for display and does not replace the stored task status. A completed task may be reopened only through an explicit new follow-up action.

## 9. Related workflows and system behavior
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validates active user authentication and session validity prior to executing use case actions. |
| System behavior | Task creation / completion | F06/UC-001 — Log Lead Interaction & Timeline | Timeline updates are part of the task flow. |

## 10. Glossary and Terminology
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Term | Definition |
|---|---|
| **Follow-up Task** | A reminder task that prompts a Counselor to contact a lead or handle the lead’s record by a specified time. |

## PA4 implementation and verification
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

The Tasks page shows the Lead, priority, assignee and derived Overdue status, with search by task title or Lead name. The [Spec Kit API contract](../../E_Implementation/Source_Code/src/specs/007-pa4-follow-up-tasks/contracts/tasks-api.md) documents task scope and state transitions.
