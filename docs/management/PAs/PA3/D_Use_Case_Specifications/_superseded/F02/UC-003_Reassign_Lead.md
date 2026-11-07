> **Superseded:** This historical draft is retained for traceability. Use `../../F03/UC-008_Assign_Reassign_Leads.md` for the current approved behavior.

# Use-Case Specification: UC-003 — Reassign Lead
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 (draft) |
| Primary actor | Manager |
| Related functional requirements | F02 — Team & Assignment Management; F01 — Authentication & Account Management; F06 — Activity & Task Management. Detailed FR-IDs: TBD. |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

An authorized Manager transfers a Lead that is already assigned to one Counselor to any other active Counselor within the Manager's authorized scope, regardless of team. On reassignment, all open tasks associated with the Lead are set to **Closed**, and future appointments are set to **Cancelled**, with the reason **Lead reassigned**. The former Counselor can view the Lead record only and cannot view its related tasks or appointments. The destination Counselor becomes the assigned Counselor. This workflow differs from F02/UC-002 — Assign Lead (initial assignment). On successful reassignment, the Lead's team association is updated to the destination Counselor's team. The former Counselor retains view-only access to the Lead for as long as the Lead exists, including after subsequent reassignments.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Primary actor:** Manager, acting within authorized scope.
- **Supporting actors / external systems:** Nexus CRM system. No external service is specified.
- **Affected actors:** Former Counselor and new assigned Counselor.

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- Manager is authenticated and authorized to manage the target Lead.
- Lead exists and already has an assigned Counselor.
- At least one different active Counselor is available within the Manager's authorized scope.
- The system can identify the Lead's associated open tasks and appointments.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

Manager initiates **Reassign Lead** for an already assigned Lead. Exact navigation is TBD.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

1. **Actor:** Opens an assigned Lead and initiates Reassign Lead.
2. **System:** Checks Manager permission and Lead scope.
3. **System:** Shows the current Counselor and active destination Counselors within the Manager's authorized scope, regardless of team.
4. **Actor:** Selects a different Counselor and submits the reassignment request.
5. **System:** Validates Lead availability, Manager authorization, that the destination Counselor is active and within the Manager's scope, and that the destination differs from the current Counselor. No same-team restriction applies to the destination Counselor.
6. **System:** Sets all open tasks associated with the Lead to **Closed** and sets future appointments associated with the Lead to **Cancelled**, recording **Lead reassigned** as the reason.
7. **System:** Updates the Lead owner, associates the Lead with the destination Counselor's team, applies view-only Lead access for the former Counselor, and records the successful reassignment audit event (action: **Lead reassigned**; Manager ID; Lead ID; previous/new Counselor IDs; previous/new team IDs; offset-aware Asia/Ho_Chi_Minh timestamp). Commit all changes from steps 6 and 7 together as one atomic operation only if all succeed; restrict audit access to authorized roles.
8. **System:** After the commit succeeds, sends an in-app notification about the reassignment to both the new and former Counselors. If delivery fails, queues the notification for automatic retry; notification failure does not undo the successful reassignment.
9. **System:** Confirms successful reassignment.

**Consistency:** Task closures, appointment cancellations, Lead ownership, team association, former-Counselor access, and the audit event are committed as one atomic reassignment. If any required update fails before commit, the system rolls back every change made by this request and preserves the pre-request state.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

### 6.1 Unauthorized Manager or Lead outside scope
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 2 or 5.
1. **System:** Rejects the request without changing assignment, activities, or access.
- **Resolution:** End without reassignment.

### 6.2 Lead missing or unassigned
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 1 or 5.
1. **System:** Detects that the Lead is unavailable or has no current Counselor.
2. **System:** Does not proceed with reassignment.
- **Resolution:** End; for an unassigned Lead, use F02/UC-002 — Assign Lead.

### 6.3 Destination Counselor unavailable or outside the Manager's scope
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 5.
1. **System:** Detects that the selected Counselor is inactive or outside the Manager's authorized scope and rejects the selection.
2. **Actor:** May choose another active Counselor within scope.
- **Resolution:** Return to step 4 or end without changes.

### 6.4 Destination is the current Counselor
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 5.
1. **System:** Does not reassign the Lead or close tasks and appointments.
- **Resolution:** Return to step 4 or end without changes.

### 6.5 Manager cancels
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 4 before submission.
1. **Actor:** Cancels the request.
2. **System:** Leaves assignment, related activities, and permissions unchanged.
- **Resolution:** End.

### 6.6 An open task cannot be closed or a future appointment cannot be cancelled
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 6.
1. **System:** Encounters an error while closing an open task or cancelling a future appointment.
2. **System:** Rolls back any task/appointment status changes already made by this request and leaves the Lead's assigned Counselor, team association, former-Counselor access, and audit state unchanged.
3. **System:** Reports that reassignment did not complete.
- **Resolution:** End without reassignment. The Manager may retry after reviewing the current Lead and related records; this request leaves no task or appointment status changes behind.

### 6.7 Ownership, access, or audit update fails
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 7.
1. **System:** Cannot commit the new Counselor assignment, the Lead's team update, the former-Counselor access restriction, or the audit record together.
2. **System:** Rolls back all changes made by this request, including task closures and appointment cancellations, and leaves the Lead assigned to the former Counselor with its existing team association, access permissions, and audit state.
3. **System:** Reports that reassignment did not complete.
- **Resolution:** The Manager may retry after reviewing the current state; no changes from the failed request remain.

### 6.8 Concurrent reassignment or record change
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow steps 5–7.
1. **System:** Detects that the Lead assignment or team association changed after the Manager opened the reassignment flow.
2. **System:** Rejects the stale reassignment and does not overwrite the latest owner, team, or access permissions.
3. **System:** Rolls back task/appointment changes made by this stale request without overwriting newer concurrent changes.
4. **System:** Informs the Manager that the Lead changed and asks them to refresh before retrying.
- **Resolution:** End without applying this request. Preserve the latest concurrent Lead/team state and roll back only changes made by this stale request; no specific locking mechanism is assumed.

### 6.9 In-app notification cannot be delivered
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 8.
1. **System:** Has committed the reassignment and audit record but cannot immediately deliver an in-app notification to one or both Counselors.
2. **System:** Queues the notification for automatic retry and does not roll back the successful reassignment.
- **Resolution:** The reassignment remains successful while notification delivery is retried.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- The Lead is assigned to the selected active Counselor within the Manager's authorized scope.
- The Lead's team association is updated to the team of the destination Counselor.
- All open tasks associated with the Lead have status **Closed**, and future appointments have status **Cancelled**, with reason **Lead reassigned**.
- The former Counselor can view the Lead record only and cannot access its related tasks or appointments.
- A successful reassignment audit event is recorded with the confirmed fields.
- The system sends an in-app notification to both the new and former Counselors; if immediate delivery fails, it queues automatic retry without undoing the reassignment.
- System confirms successful reassignment.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- Invalid, canceled, and unauthorized requests do not change the assignment.
- The reassignment is all-or-nothing: if any required task, appointment, ownership, team, access, or audit update fails before commit, all changes made by this request are rolled back and the pre-request state remains.
- A failed operation is not reported as successful.
- Sensitive data is not exposed through error responses.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **NFR01 — Accessibility:** WCAG 2.1 AA target.
- **NFR02 — Performance:** p95 ≤ 2 seconds for standard CRM reads/writes under specified test conditions; applicability to multi-record reassignment TBD.
- **NFR03 — Security:** Enforce Manager scope and former-Counselor view-only permissions; do not expose secrets, passwords, or session tokens in logs or client errors.
- **NFR04 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **F02 confirmed rule:** Manager transfers a Lead to a different Counselor; any active Counselor within the Manager's authorized scope may receive it. The Lead's team association follows the destination Counselor's team.
- **F06 confirmed rule:** On successful reassignment, all open tasks associated with the Lead are set to **Closed** and future appointments to **Cancelled**, with reason **Lead reassigned**.
- **NFR07 — Auditability:** On successful Lead reassignment, record the actor, action type, affected Lead ID, previous and new Counselor IDs, previous and new team IDs, and an offset-aware timestamp in Asia/Ho_Chi_Minh. Restrict audit access to authorized roles.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Related workflow — initial assignment | Preconditions; 6.2 | F02/UC-002 — Assign Lead | Used when a Lead has no assigned Counselor. |
| Related workflow — team lifecycle | Preconditions; section 8 | F02/UC-001 — Manage Teams | Disbanding removes team association but preserves assigned Counselor. |
| Related workflow — Counselor team membership | Step 5 | F01/UC-005 — Edit Staff Account | Counselor team membership changes occur in UC-005. |
| Related workflow — tasks and appointments | Step 6 | F06 — Activity & Task Management (UC-IDs TBD) | Close open Lead tasks and appointments. |
| Authorization dependency | Steps 2, 5, 7 | F01 — Authentication & Account Management | Validate Manager scope and former-Counselor view-only access. |

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The UI evidence below includes a dedicated PNG for each listed validation, authorization, conflict, and persistence outcome so the result is visible in the prototype.

| Screen ID | Screen name | Flow step(s) / branch | PNG preview | PNG file |
|---|---|---|---|---|
| UI-01 | Lead Detail — Current Owner | Basic steps 1–2 | [Open PNG](../../Prototypes/F03/UC-008/UI-12_Lead-Current-Owner.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-12_Lead-Current-Owner.png) |
| UI-02 | Select Replacement Counselor | Basic steps 3–5; alternative flows 6.3–6.5 and 6.8 | [Open PNG](../../Prototypes/F03/UC-008/UI-13_Select-Replacement-Counselor.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-13_Select-Replacement-Counselor.png) |
| UI-03 | Reassignment Success | Basic steps 6–9 | [Open PNG](../../Prototypes/F03/UC-008/UI-14_Reassignment-Success.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-14_Reassignment-Success.png) |
| UI-04 | Reassignment Failure | Alternative flows 6.1–6.4 and 6.6–6.9 | [Open PNG](../../Prototypes/F03/UC-008/UI-15_Reassignment-Failure.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-15_Reassignment-Failure.png) |
| UI-05 | Lead Read-Only Detail | Basic step 7; former Counselor access rule | [Open PNG](../../Prototypes/F03/UC-008/UI-16_Former-Counselor-Read-Only-Lead.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-16_Former-Counselor-Read-Only-Lead.png) |
| UI-06 | Invalid Reassignment Target | Alternative flows 6.3–6.4 | [Open PNG](../../Prototypes/F03/UC-008/UI-17_Invalid-Reassignment-Target.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-17_Invalid-Reassignment-Target.png) |
| UI-07 | Task / Appointment Rollback | Alternative flows 6.6–6.7 | [Open PNG](../../Prototypes/F03/UC-008/UI-18_Task-Appointment-Transfer-Rollback.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-18_Task-Appointment-Transfer-Rollback.png) |
| UI-08 | Reassignment Access / Conflict | Alternative flows 6.1–6.2 and 6.8 | [Open PNG](../../Prototypes/F03/UC-008/UI-19_Reassignment-Access-Or-Conflict.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-19_Reassignment-Access-Or-Conflict.png) |
| UI-09 | Notification Delivery Warning | Alternative flow 6.9 | [Open PNG](../../Prototypes/F03/UC-008/UI-20_Reassignment-Notification-Retry.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-20_Reassignment-Notification-Retry.png) |
### PNG screen previews

![UI-01 — Lead Detail — Current Owner](../../Prototypes/F03/UC-008/UI-12_Lead-Current-Owner.png)
![UI-02 — Select Replacement Counselor](../../Prototypes/F03/UC-008/UI-13_Select-Replacement-Counselor.png)
![UI-03 — Reassignment Success](../../Prototypes/F03/UC-008/UI-14_Reassignment-Success.png)
![UI-04 — Reassignment Failure](../../Prototypes/F03/UC-008/UI-15_Reassignment-Failure.png)
![UI-05 — Lead Read-Only Detail](../../Prototypes/F03/UC-008/UI-16_Former-Counselor-Read-Only-Lead.png)

![UI-06 — Invalid Reassignment Target](../../Prototypes/F03/UC-008/UI-17_Invalid-Reassignment-Target.png)
![UI-07 — Task / Appointment Rollback](../../Prototypes/F03/UC-008/UI-18_Task-Appointment-Transfer-Rollback.png)
![UI-08 — Reassignment Access / Conflict](../../Prototypes/F03/UC-008/UI-19_Reassignment-Access-Or-Conflict.png)
![UI-09 — Notification Delivery Warning](../../Prototypes/F03/UC-008/UI-20_Reassignment-Notification-Retry.png)

## 11. Open questions / glossary (optional)
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Term / question | Definition / owner / status |
|---|---|
| Reassign Lead | Confirmed: transfer an already-assigned Lead to a different Counselor. |
| Former Counselor | Confirmed: may view the Lead record only and cannot view related tasks or appointments. View-only access remains while the Lead exists, including after subsequent reassignments. |
| Open tasks / appointments | Confirmed: set all open tasks to **Closed** and future appointments to **Cancelled**, recording **Lead reassigned** as the reason. |
| Destination Counselor and team | Confirmed: any active Counselor within the Manager's authorized scope may receive the reassigned Lead, regardless of team. On success, the Lead's team association is updated to the destination Counselor's team. |
| Disbanded-team Lead | May be reassigned to any active Counselor within the Manager's authorized scope; on success, the Lead becomes associated with the destination Counselor's team. |
| Eligible Counselor | Confirmed: any active Counselor within the Manager's authorized scope; same-team membership is not required. |
| Failure atomicity and concurrency | Confirmed: task/appointment, Lead ownership/team, access, and audit changes commit together. If any required update fails, roll back this request and preserve the pre-request state. Reject stale concurrent requests without overwriting newer data. |
| Notifications | Confirmed: after successful reassignment, send an in-app notification to both the new and former Counselors. If delivery fails, retain the successful reassignment and automatically retry notification delivery. |
| Audit history | Confirmed: audit successful reassignment with the actor, action, Lead ID, previous/new Counselor IDs, previous/new team IDs, and an offset-aware Asia/Ho_Chi_Minh timestamp; restrict access to authorized roles. |
| UI evidence | Current PNG prototypes are linked and embedded in Section 10; no external design-tool URLs are supplied. |
| Detailed FR-IDs | TBD; F01, F02, F06 are Vision feature groups. |
