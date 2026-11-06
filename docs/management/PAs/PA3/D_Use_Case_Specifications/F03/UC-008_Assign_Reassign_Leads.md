# Use-Case Specification: UC-LM-08 — Assign and Reassign Leads
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 |
| Primary actor | Admissions Manager (Manager) |
| Related functional requirements | FR-004 — Server-side access scope; FR-013 — Manual assignment/reassignment; FR-014 — Ownership handover history; FR-015 — Workload transfer and notifications; FR-016 — Transactional audit; FR-017 — Safe error handling |

## 1. Brief description

A Manager can assign a Lead that has no Counselor owner or transfer an owned Lead to another Counselor. The destination must be active and belong to the same team the Manager manages. On transfer, open tasks and future appointments move to the new Counselor; completed work and history remain unchanged. The former Counselor may view the Lead record only and cannot view related tasks or appointments.

## 2. Actors

- **Primary actor:** Manager — assigns Leads within the authorized team scope.
- **Affected actors:** New Counselor (receives the Lead); former Counselor (for transfers). Counselors cannot assign or reassign Leads.
- **Supporting systems:** In-app notifications, Activity Timeline, and Audit Log.

## 3. Preconditions

1. The Manager is authenticated and authorized to manage the relevant Lead.
2. The Lead exists within the Manager's authorized scope. It may be unassigned (`owner_id = NULL`) or owned by a Counselor.
3. The destination is an active Counselor in the same team managed by the Manager. For a transfer, the destination must differ from the current owner.

## 4. Trigger

The Manager selects one or more Leads and chooses **Assign** for unassigned Leads or **Reassign** for owned Leads. The operation may be single-record or bulk, within system-supported limits.

## 5. Basic flow — main success scenario

1. The actor opens the Lead List and filters for unassigned Leads or selects owned Leads to transfer.
2. The actor selects one or more Leads and chooses **Assign/Reassign**.
3. The system displays selected Leads, current owners when present, active Counselors on the same team, workload, and a handover-note field.
4. The actor selects a destination Counselor, enters a handover note when required, and confirms.
5. The system checks Manager authorization, each Lead's team, destination eligibility and active status, whether the destination differs from the current owner for transfers, and each Lead's current version.
6. In one atomic transaction for the selection, the system updates `owner_id`; for transferred Leads it moves open tasks and future appointments to the new Counselor. Completed tasks/appointments, prior activity, and history remain unchanged. It records assignment or handover history for each Lead in the Activity Timeline and Audit Log.
7. The system commits, sends post-commit notifications to the new Counselor (and former Counselor on transfer), reports the result, and refreshes the list.

## 6. Alternative flows and exceptions

### 6.1 No eligible Counselor
At step 3, if the team has no active eligible Counselor, the system explains that the action cannot proceed and disables confirmation. The Manager may close the dialog or try again after team membership changes.

### 6.2 Invalid or out-of-team Counselor
At step 5, if the Counselor is inactive, has left the team, is outside the authorized team, or is the current owner for a transfer, the system rejects the request without changing data.

### 6.3 Concurrent Lead change
At step 5, if another user has assigned, transferred, or edited a Lead since the dialog was opened, the system detects the stale version and rejects the whole bulk transaction. It identifies conflicting Leads so the actor can reload and confirm again.

### 6.4 Transaction failure
At step 6, if any Lead, task, appointment, or audit update fails, the system rolls back the entire transaction. No partial changes are saved, and the actor can retry.

### 6.5 Enrolled or Lost Lead
At step 3, the system requires a handover reason for a Lead in Enrolled or Lost status. With a valid reason, the flow continues; canceling leaves data unchanged.

### 6.6 Former Counselor views a transferred Lead
After a successful transfer, the former Counselor can open the Lead in read-only mode under the approved access policy. Related tasks and appointments are not visible to the former Counselor. The new Counselor receives access under the current ownership policy.

### 6.7 Notification delivery failure
Notifications are sent after commit. A delivery failure does not undo a successful assignment or transfer; the system records the delivery state for retry.

## 7. Postconditions

### Success guarantee
- Each Lead has the selected eligible Counselor as owner, and assignment/transfer history is recorded.
- For transfers, open tasks and future appointments move to the new Counselor; completed work and history remain unchanged.
- The former Counselor can view only the Lead record; the new Counselor can access the Lead and related work under current permissions.

### Minimal guarantee / failure outcome
On failure or cancellation, no Lead in the transaction is partially updated. Owners, tasks, appointments, access, and history remain as before.

## 8. Special requirements

- **Scope:** Only a Manager can assign or transfer, and only to a Counselor in the same managed team. This use case has no Admin actor.
- **Handover:** Transfer open tasks and future appointments atomically with the Lead owner; preserve completed work and history.
- **Post-transfer access:** The former Counselor can view the Lead only, not its tasks or appointments.
- **Atomicity:** Any failure to save a Lead or related work item rolls back the entire bulk operation. Notifications run after commit.

## 9. Related use cases and in-flow system behavior

Authentication and Manager authorization are checked as preconditions at step 5, using the active session from F01/UC-002 — Log In. Assignment history, timeline entries, and audit records are written as system behavior in step 6. No formal `include` or `extend` relationship is defined.

## 10. UI prototype evidence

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
