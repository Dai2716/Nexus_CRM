# Use-Case Specification: F03/UC-008 — Assign and Reassign Leads
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 |
| Primary actor | Admissions Manager (Manager) |
| Related functional requirements | FR-004 — Server-side access scope; FR-013 — Manual assignment/reassignment; FR-014 — Ownership handover history; FR-015 — Workload transfer and notifications; FR-016 — Transactional audit; FR-017 — Safe error handling |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

A Manager can assign a Lead that has no Counselor owner or transfer an owned Lead to another Counselor. Every Manager in the organization can view and assign unassigned Leads; an unassigned Lead may be assigned only to an active Counselor on the acting Manager's team. Owned Leads remain within the Manager's team scope, and their destination must be an active Counselor on that team. On transfer, open tasks and future appointments move to the new Counselor; completed work and history remain unchanged. The former Counselor may view the Lead record only and cannot view related tasks or appointments.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:** Manager — assigns Leads within the authorized team scope.
- **Affected actors:** New Counselor (receives the Lead); former Counselor (for transfers). Counselors cannot assign or reassign Leads.
- **Supporting systems:** In-app notifications, Activity Timeline, and Audit Log.

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The Manager is authenticated and authorized to manage the relevant Lead.
2. The Lead exists within the Manager's authorized scope. An unassigned Lead (`owner_id = NULL`) is visible to every Manager in the organization; an owned Lead must be assigned within the acting Manager's team scope.
3. The destination is an active Counselor on the acting Manager's team. This team restriction applies even when the unassigned Lead is visible organization-wide. For a transfer, the destination must differ from the current owner.

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The Manager selects one or more Leads and chooses **Assign** for unassigned Leads or **Reassign** for owned Leads. The operation may be single-record or bulk, within system-supported limits.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The actor opens the Lead List and filters for unassigned Leads or selects owned Leads to transfer.
2. The actor selects one or more Leads and chooses **Assign/Reassign**.
3. The system displays selected Leads, current owners when present, active Counselors on the Manager's team, workload, and a handover-note field.
4. The actor selects a destination Counselor, enters a handover note when required, and confirms.
5. The system checks Manager authorization for each Lead (organization scope for unassigned Leads; team scope for owned Leads), destination eligibility and active status, whether the destination is on the acting Manager's team, whether the destination differs from the current owner for transfers, and each Lead's current version.
6. In one atomic transaction for the selection, the system updates `owner_id`; for transferred Leads it moves open tasks and future appointments to the new Counselor. Completed tasks/appointments, prior activity, and history remain unchanged. It records assignment or handover history for each Lead in the Activity Timeline and Audit Log.
7. The system commits, sends post-commit notifications to the new Counselor (and former Counselor on transfer), reports the result, and refreshes the list.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 No eligible Counselor
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
At step 3, if the acting Manager's team has no active eligible Counselor, the system explains that the action cannot proceed and disables confirmation. The Manager may close the dialog or try again after team membership changes.

### 6.2 Invalid or out-of-team Counselor
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
At step 5, if the Counselor is inactive, has left the acting Manager's team, is otherwise outside the permitted assignment scope, or is the current owner for a transfer, the system rejects the request without changing data.

### 6.3 Concurrent Lead change
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
At step 5, if another user has assigned, transferred, or edited a Lead since the dialog was opened, the system detects the stale version and rejects the whole bulk transaction. It identifies conflicting Leads so the actor can reload and confirm again.

### 6.4 Transaction failure
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
At step 6, if any Lead, task, appointment, or audit update fails, the system rolls back the entire transaction. No partial changes are saved, and the actor can retry.

### 6.5 Enrolled or Lost Lead
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
At step 3, the system requires a handover reason for a Lead in Enrolled or Lost status. With a valid reason, the flow continues; canceling leaves data unchanged.

### 6.6 Former Counselor views a transferred Lead
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
After a successful transfer, the former Counselor can open the Lead in read-only mode under the approved access policy. Related tasks and appointments are not visible to the former Counselor. The new Counselor receives access under the current ownership policy.

### 6.7 Notification delivery failure
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
Notifications are sent after commit. A delivery failure does not undo a successful assignment or transfer; the system records the delivery state for retry.

### 6.8 Invalid selection or missing handover reason
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before confirmation, require 1 to 50 eligible Leads and the required handover reason for Enrolled or Lost Leads. Reject an empty, oversized, mixed unauthorized, or otherwise invalid selection without changing any owner.

### 6.9 Lead unavailable or authorization changed
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Recheck the active Manager session, each Lead and destination Counselor before commit. If a Lead is missing, archived, or outside scope, show a safe error without protected details and reject the entire selection. Reload authorized data before retrying.

### 6.10 Manager cancels assignment
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before confirmation the Manager closes the dialog. Discard unsent changes; preserve all owners, tasks, appointments and history.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- Each Lead has the selected eligible Counselor as owner, and assignment/transfer history is recorded.
- For transfers, open tasks and future appointments move to the new Counselor; completed work and history remain unchanged.
- The former Counselor can view only the Lead record; the new Counselor can access the Lead and related work under current permissions.

### Minimal guarantee / failure outcome
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
On failure or cancellation, no Lead in the transaction is partially updated. Owners, tasks, appointments, access, and history remain as before.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Scope:** Only a Manager can assign or transfer. Every Manager in the organization can view and assign unassigned Leads, but may select only a Counselor on their own team. Owned Leads are limited to the Manager's team. This use case has no Admin actor.
- **Handover:** Transfer open tasks and future appointments atomically with the Lead owner; preserve completed work and history.
- **Post-transfer access:** The former Counselor can view the Lead only, not its tasks or appointments.
- **Atomicity:** Any failure to save a Lead or related work item rolls back the entire bulk operation. Notifications run after commit.

## 9. Related use cases and in-flow system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Authentication and Manager authorization are checked as preconditions at step 5, using the active session from F01/UC-002 — Log In. Assignment history, timeline entries, and audit records are written as system behavior in step 6. No formal `include` or `extend` relationship is defined.

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Meaning | Flow / branch | Prototype asset |
|---|---|---|---|
| UI-01 | Lead list and action selection | Steps 1–2 | [UI-01_Lead-Assignment-List.png](../Prototypes/F03/UC-008/UI-01_Lead-Assignment-List.png) |
| UI-02 | Counselor and workload dialog | Steps 3–4 | [UI-02_Lead-Assignment-Dialog.png](../Prototypes/F03/UC-008/UI-02_Lead-Assignment-Dialog.png) |
| UI-03 | Lead conflict or invalid Counselor | 6.2–6.3 | [UI-03_Lead-Assignment-Conflict.png](../Prototypes/F03/UC-008/UI-03_Lead-Assignment-Conflict.png) |
| UI-04 | Unassigned-Lead-Queue | Related exception flow | [UI-04_Unassigned-Lead-Queue.png](../Prototypes/F03/UC-008/UI-04_Unassigned-Lead-Queue.png) |
| UI-05 | Select-Counselor-For-Assignment | Related exception flow | [UI-05_Select-Counselor-For-Assignment.png](../Prototypes/F03/UC-008/UI-05_Select-Counselor-For-Assignment.png) |
| UI-06 | Initial-Assignment-Confirmation | Related exception flow | [UI-06_Initial-Assignment-Confirmation.png](../Prototypes/F03/UC-008/UI-06_Initial-Assignment-Confirmation.png) |
| UI-07 | Initial-Assignment-Failure | Related exception flow | [UI-07_Initial-Assignment-Failure.png](../Prototypes/F03/UC-008/UI-07_Initial-Assignment-Failure.png) |
| UI-08 | No-Eligible-Counselor | Related exception flow | [UI-08_No-Eligible-Counselor.png](../Prototypes/F03/UC-008/UI-08_No-Eligible-Counselor.png) |
| UI-09 | Lead-Already-Assigned | Related exception flow | [UI-09_Lead-Already-Assigned.png](../Prototypes/F03/UC-008/UI-09_Lead-Already-Assigned.png) |
| UI-10 | Assignment-Access-Denied | Related exception flow | [UI-10_Assignment-Access-Denied.png](../Prototypes/F03/UC-008/UI-10_Assignment-Access-Denied.png) |
| UI-11 | Initial-Assignment-Concurrency-Failure | Related exception flow | [UI-11_Initial-Assignment-Concurrency-Failure.png](../Prototypes/F03/UC-008/UI-11_Initial-Assignment-Concurrency-Failure.png) |
| UI-12 | Lead-Current-Owner | Related exception flow | [UI-12_Lead-Current-Owner.png](../Prototypes/F03/UC-008/UI-12_Lead-Current-Owner.png) |
| UI-13 | Select-Replacement-Counselor | Related exception flow | [UI-13_Select-Replacement-Counselor.png](../Prototypes/F03/UC-008/UI-13_Select-Replacement-Counselor.png) |
| UI-14 | Reassignment-Success | Related exception flow | [UI-14_Reassignment-Success.png](../Prototypes/F03/UC-008/UI-14_Reassignment-Success.png) |
| UI-15 | Reassignment-Failure | Related exception flow | [UI-15_Reassignment-Failure.png](../Prototypes/F03/UC-008/UI-15_Reassignment-Failure.png) |
| UI-16 | Former-Counselor-Read-Only-Lead | Related exception flow | [UI-16_Former-Counselor-Read-Only-Lead.png](../Prototypes/F03/UC-008/UI-16_Former-Counselor-Read-Only-Lead.png) |
| UI-17 | Invalid-Reassignment-Target | Related exception flow | [UI-17_Invalid-Reassignment-Target.png](../Prototypes/F03/UC-008/UI-17_Invalid-Reassignment-Target.png) |
| UI-18 | Task-Appointment-Transfer-Rollback | Related exception flow | [UI-18_Task-Appointment-Transfer-Rollback.png](../Prototypes/F03/UC-008/UI-18_Task-Appointment-Transfer-Rollback.png) |
| UI-19 | Reassignment-Access-Or-Conflict | Related exception flow | [UI-19_Reassignment-Access-Or-Conflict.png](../Prototypes/F03/UC-008/UI-19_Reassignment-Access-Or-Conflict.png) |
| UI-20 | Reassignment-Notification-Retry | Related exception flow | [UI-20_Reassignment-Notification-Retry.png](../Prototypes/F03/UC-008/UI-20_Reassignment-Notification-Retry.png) |


### Prototype previews
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

![UI-01 — Lead list and assignment selection](../Prototypes/F03/UC-008/UI-01_Lead-Assignment-List.png)

![UI-02 — Counselor and workload selection](../Prototypes/F03/UC-008/UI-02_Lead-Assignment-Dialog.png)

## Linked prototype screen previews
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The existing linked states below are embedded for PDF export.

![UI-03 Lead-Assignment-Conflict](../Prototypes/F03/UC-008/UI-03_Lead-Assignment-Conflict.png)

![UI-04 Unassigned-Lead-Queue](../Prototypes/F03/UC-008/UI-04_Unassigned-Lead-Queue.png)

![UI-05 Select-Counselor-For-Assignment](../Prototypes/F03/UC-008/UI-05_Select-Counselor-For-Assignment.png)

![UI-06 Initial-Assignment-Confirmation](../Prototypes/F03/UC-008/UI-06_Initial-Assignment-Confirmation.png)

![UI-07 Initial-Assignment-Failure](../Prototypes/F03/UC-008/UI-07_Initial-Assignment-Failure.png)

![UI-08 No-Eligible-Counselor](../Prototypes/F03/UC-008/UI-08_No-Eligible-Counselor.png)

![UI-09 Lead-Already-Assigned](../Prototypes/F03/UC-008/UI-09_Lead-Already-Assigned.png)

![UI-10 Assignment-Access-Denied](../Prototypes/F03/UC-008/UI-10_Assignment-Access-Denied.png)

![UI-11 Initial-Assignment-Concurrency-Failure](../Prototypes/F03/UC-008/UI-11_Initial-Assignment-Concurrency-Failure.png)

![UI-12 Lead-Current-Owner](../Prototypes/F03/UC-008/UI-12_Lead-Current-Owner.png)

![UI-13 Select-Replacement-Counselor](../Prototypes/F03/UC-008/UI-13_Select-Replacement-Counselor.png)

![UI-14 Reassignment-Success](../Prototypes/F03/UC-008/UI-14_Reassignment-Success.png)

![UI-15 Reassignment-Failure](../Prototypes/F03/UC-008/UI-15_Reassignment-Failure.png)

![UI-16 Former-Counselor-Read-Only-Lead](../Prototypes/F03/UC-008/UI-16_Former-Counselor-Read-Only-Lead.png)

![UI-17 Invalid-Reassignment-Target](../Prototypes/F03/UC-008/UI-17_Invalid-Reassignment-Target.png)

![UI-18 Task-Appointment-Transfer-Rollback](../Prototypes/F03/UC-008/UI-18_Task-Appointment-Transfer-Rollback.png)

![UI-19 Reassignment-Access-Or-Conflict](../Prototypes/F03/UC-008/UI-19_Reassignment-Access-Or-Conflict.png)

![UI-20 Reassignment-Notification-Retry](../Prototypes/F03/UC-008/UI-20_Reassignment-Notification-Retry.png)


## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 6.1 No eligible Counselor
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-01.svg)

![6.1 No eligible Counselor](../Prototypes/F03/UC-008/UI-ALT-01.png)

### 6.2 Invalid or out-of-team Counselor
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-02.svg)

![6.2 Invalid or out-of-team Counselor](../Prototypes/F03/UC-008/UI-ALT-02.png)

### 6.3 Concurrent Lead change
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-03.svg)

![6.3 Concurrent Lead change](../Prototypes/F03/UC-008/UI-ALT-03.png)

### 6.4 Transaction failure
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-04.svg)

![6.4 Transaction failure](../Prototypes/F03/UC-008/UI-ALT-04.png)

### 6.5 Enrolled or Lost Lead
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-05.svg)

![6.5 Enrolled or Lost Lead](../Prototypes/F03/UC-008/UI-ALT-05.png)

### 6.6 Former Counselor views a transferred Lead
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-06.svg)

![6.6 Former Counselor views a transferred Lead](../Prototypes/F03/UC-008/UI-ALT-06.png)

### 6.7 Notification delivery failure
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-07.svg)

![6.7 Notification delivery failure](../Prototypes/F03/UC-008/UI-ALT-07.png)

### 6.8 Invalid selection or missing handover reason
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-08.svg)

![6.8 Invalid selection or missing handover reason](../Prototypes/F03/UC-008/UI-ALT-08.png)

### 6.9 Lead unavailable or authorization changed
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-09.svg)

![6.9 Lead unavailable or authorization changed](../Prototypes/F03/UC-008/UI-ALT-09.png)

### 6.10 Manager cancels assignment
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-008/UI-ALT-10.svg)

![6.10 Manager cancels assignment](../Prototypes/F03/UC-008/UI-ALT-10.png)

