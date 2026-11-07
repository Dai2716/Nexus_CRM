> **Superseded:** This historical draft is retained for traceability. Use `../../F03/UC-008_Assign_Reassign_Leads.md` for the current approved behavior.

# Use-Case Specification: UC-002 — Assign Lead
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 (draft) |
| Primary actor | Manager |
| Related functional requirements | F02 — Team & Assignment Management (Vision feature; detailed FR-IDs TBD); F01 — Authentication & Account Management (authorization); F03 — Lead Management (Lead records) |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

This use case enables an authorized Manager to manually assign an unassigned Lead from the queue to any active Counselor within the Manager's authorized scope, regardless of team. Unassigned Leads remain in the queue until a Manager assigns them; the system does not automatically distribute Leads, including when no Manager is on duty. On assignment, the Lead's team association is set to the destination Counselor's team. Changing an existing Counselor assignment is handled by F02/UC-003 — Reassign Lead.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Primary actor:** Manager — assigns Leads within their authorized management scope.
- **Supporting actors / external systems:** Nexus CRM system — verifies authorization and Counselor status, records the assignment, and synchronizes the Lead team association with its new owner. No external integration is specified in the Vision.
- **Affected actor:** Counselor — becomes responsible for the assigned Lead, subject to record-level permissions.

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- The Manager is authenticated and authorized to assign Leads within the relevant management scope.
- The target Lead exists, is accessible within the Manager's authorized scope, and has no current Counselor assignment.
- This is an **initial assignment**. An unassigned Lead has no Counselor owner. Leads remain queued for Manager action; no automatic assignment or workload-balancing behavior occurs.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The Manager opens the unassigned Lead queue and selects an eligible Lead to assign. The precise navigation path and screen labels remain to be designed.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

1. **Actor (Manager):** Opens the unassigned Lead queue within the Manager's authorized scope.
2. **System:** Lists unassigned Leads in that scope, ordered by creation time from oldest to newest.
3. **Actor (Manager):** Selects a Lead to assign.
4. **System:** Verifies the Lead has no Counselor assignment and presents active Counselors within the Manager's authorized scope, regardless of team; the Counselor's current team is shown.
5. **Actor (Manager):** Selects a Counselor and submits the assignment request.
6. **System:** Revalidates Manager authorization, the Lead's unassigned state, and the selected Counselor's active status and authorized scope.
7. **System:** Saves the Lead-to-Counselor assignment and updates the Lead's team association to the destination Counselor's team.
8. **System:** Removes the Lead from the unassigned queue, makes it available to the assigned Counselor according to record-level permissions, and confirms assignment.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

### 6.1 Manager lacks authorization or Lead is outside scope
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 2 or step 6.
1. **System:** Detects insufficient permissions or that the Lead is outside the Manager's authorized scope.
2. **System:** Rejects the assignment request without changing the Lead's Counselor assignment.
3. **System:** Provides an appropriate access-denied response without exposing unauthorized record details.
- **Resolution:** End the use case without assignment.

### 6.2 Lead is missing or unavailable
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 3 or step 6.
1. **System:** Cannot find the selected Lead or determines it is unavailable for assignment.
2. **System:** Does not create an assignment and informs the Manager that the Lead must be available and unassigned.
- **Resolution:** End without assignment; the Manager may refresh the queue.

### 6.3 No eligible active Counselor in the Manager's scope
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 4.
1. **System:** Finds no active Counselor within the Manager's authorized scope.
2. **System:** Indicates that no eligible assignee is available.
- **Resolution:** End without assignment. Any later staff/team-membership change is handled separately under F01/UC-005 — Edit Staff Account.

### 6.4 Selected Counselor becomes unavailable or falls outside scope
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 6.
1. **System:** Detects that the selected Counselor is no longer active, falls outside the Manager's scope, or otherwise cannot receive the assignment.
2. **System:** Rejects the assignment and leaves the Lead's existing assignment state unchanged.
3. **Actor:** May select another eligible Counselor, if one is available.
- **Resolution:** Rejoin at basic flow step 4 when possible; otherwise end without assignment.

### 6.5 Lead is already assigned
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 3 or step 6.
1. **System:** Detects an existing Counselor assignment for the Lead.
2. **System:** Does not overwrite the current Counselor assignment through this initial-assignment use case.
3. **System:** Indicates that changing the assigned Counselor belongs to the separate **Reassign Lead** use case.
- **Resolution:** End this use case without modifying the existing assignment. The Manager may open F02/UC-003 — Reassign Lead for an already assigned Lead.

### 6.6 Manager cancels before submitting
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 5.
1. **Actor:** Cancels or leaves the assignment operation before submitting.
2. **System:** Does not create a new assignment.
- **Resolution:** End the use case without changes. Exact UI cancellation behavior is **TBD**.

### 6.7 Concurrent change or persistence failure
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 6 or step 7.
1. **System:** Detects a concurrent change affecting the Lead, team, Counselor eligibility, or an error preventing the assignment from being saved.
2. **System:** Does not report the assignment as successful unless its saved state is confirmed.
3. **System:** Informs the Manager that the operation could not be completed.
- **Resolution:** End without a confirmed new assignment; retry and recovery details are **TBD**.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- The Lead is assigned to the selected eligible Counselor.
- The selected Counselor is active and within the Manager's authorized scope.
- The Lead's team association is set to the destination Counselor's team.
- The assigned Counselor can access and work with the Lead according to the Vision's record-level access restrictions.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- Unauthorized or invalid requests do not create or overwrite assignments.
- A Lead in the queue may be assigned regardless of its prior team association; on success, its team association follows the destination Counselor's team.
- Failure or cancellation is not reported as a successful assignment.
- Existing Lead-to-Counselor assignments are preserved unless changed through an authorized, separate workflow.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **NFR01 — Accessibility:** Assignment screens and messages must meet the Vision's WCAG 2.1 AA target.
- **NFR02 — Performance:** Standard CRM read/write operations are subject to the Vision's p95 response-time target of **2 seconds** under specified test conditions.
- **NFR03 — Security and scoped authorization:** Verify Manager role, management scope, and record-level permissions. Do not expose passwords, session tokens, or other secrets in logs or client-facing errors.
- **NFR04 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **F02 — Assignment rule:** A Manager manually assigns an unassigned Lead to any active Counselor within the Manager's authorized scope, regardless of team. On success, the Lead's team association follows the destination Counselor's team. The system does not assign Leads automatically.
- **F02 — Confirmed disbandment rule:** Disbanded teams cannot operate. Disbandment clears the Lead's team association but **preserves any existing Counselor assignment**. This use case must not silently clear or reassign such ownership.
- **NFR07 applicability:** The Vision explicitly specifies audit events for staff and permission changes. Whether Lead assignment requires its own audit record, fields, or timestamps is **TBD**; it is not asserted here as an approved requirement.
- **Eligibility details:** Only active Counselor status and the Manager's authorized scope are required for initial assignment; workload thresholds and team capacity do not restrict selection.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Related workflow — change existing assignee | Alternative 6.5 | F02/UC-003 — Reassign Lead | An existing Counselor assignment is not overwritten through UC-002; use UC-003 for reassignment. This is a related workflow, not a formal `include` or `extend` relationship. |

| Related workflow — team lifecycle | Alternative 6.2 | F02/UC-001 — Manage Teams | A Disbanded team is not operational. Disbandment removes team association but preserves existing Lead ownership. |
| Authorization dependency | Basic flow steps 2 and 6 | F01 — Authentication & Account Management | Role and authorized management scope are enforced. |
| Related record management | Basic flow steps 1–3 | F03 — Lead Management (Lead record and team association; no separate use-case ID assigned here) | The Lead record and its team association must be available for validation. |

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The UI evidence below includes a dedicated PNG for each listed validation, authorization, conflict, and persistence outcome so the result is visible in the prototype.

| Screen ID | Screen name | Flow step(s) / branch | PNG preview | PNG file |
|---|---|---|---|---|
| UI-01 | Unassigned Lead List | Basic steps 1–3; alternative flows 6.1–6.2 and 6.5 | [Open PNG](../../Prototypes/F03/UC-008/UI-04_Unassigned-Lead-Queue.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-04_Unassigned-Lead-Queue.png) |
| UI-02 | Select Counselor for Assignment | Basic steps 4–6; alternative flows 6.3–6.4 and 6.6 (cancel/return) | [Open PNG](../../Prototypes/F03/UC-008/UI-05_Select-Counselor-For-Assignment.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-05_Select-Counselor-For-Assignment.png) |
| UI-03 | Assignment Confirmation | Basic steps 7–8 | [Open PNG](../../Prototypes/F03/UC-008/UI-06_Initial-Assignment-Confirmation.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-06_Initial-Assignment-Confirmation.png) |
| UI-04 | Assignment Failure | Alternative flows 6.1–6.5 and 6.7 | [Open PNG](../../Prototypes/F03/UC-008/UI-07_Initial-Assignment-Failure.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-07_Initial-Assignment-Failure.png) |
| UI-05 | No Eligible Counselor | Alternative flow 6.3 | [Open PNG](../../Prototypes/F03/UC-008/UI-08_No-Eligible-Counselor.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-08_No-Eligible-Counselor.png) |
| UI-06 | Lead Already Assigned | Alternative flow 6.5 | [Open PNG](../../Prototypes/F03/UC-008/UI-09_Lead-Already-Assigned.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-09_Lead-Already-Assigned.png) |
| UI-07 | Assignment Access Denied | Alternative flows 6.1 and 6.4 | [Open PNG](../../Prototypes/F03/UC-008/UI-10_Assignment-Access-Denied.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-10_Assignment-Access-Denied.png) |
| UI-08 | Assignment Save / Concurrency Failure | Alternative flow 6.7 | [Open PNG](../../Prototypes/F03/UC-008/UI-11_Initial-Assignment-Concurrency-Failure.png) | [PNG preview](../../Prototypes/F03/UC-008/UI-11_Initial-Assignment-Concurrency-Failure.png) |
### PNG screen previews

![UI-01 — Unassigned Lead List](../../Prototypes/F03/UC-008/UI-04_Unassigned-Lead-Queue.png)
![UI-02 — Select Counselor for Assignment](../../Prototypes/F03/UC-008/UI-05_Select-Counselor-For-Assignment.png)
![UI-03 — Assignment Confirmation](../../Prototypes/F03/UC-008/UI-06_Initial-Assignment-Confirmation.png)
![UI-04 — Assignment Failure](../../Prototypes/F03/UC-008/UI-07_Initial-Assignment-Failure.png)

![UI-05 — No Eligible Counselor](../../Prototypes/F03/UC-008/UI-08_No-Eligible-Counselor.png)
![UI-06 — Lead Already Assigned](../../Prototypes/F03/UC-008/UI-09_Lead-Already-Assigned.png)
![UI-07 — Assignment Access Denied](../../Prototypes/F03/UC-008/UI-10_Assignment-Access-Denied.png)
![UI-08 — Assignment Save / Concurrency Failure](../../Prototypes/F03/UC-008/UI-11_Initial-Assignment-Concurrency-Failure.png)

## 11. Open questions / glossary (optional)
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Term / question | Definition / owner / status |
|---|---|
| Initial assignment | Assigning a Lead with no current Counselor; separated from Reassign Lead in this specification. |
| Counselor eligibility | Any active Counselor within the Manager's authorized scope may receive an unassigned Lead; team membership does not restrict selection. |
| Management scope | **Vision-confirmed:** Manager may act only within authorized scope. Detailed scope model TBD. |
| Eligible Counselor | Active Counselor within the Manager's authorized scope. |
| Lead with no team | May be assigned from the queue; on success, its team association becomes the destination Counselor's team. |
| Disbanded team | **Confirmed:** Non-operational; its Leads lose team association while retaining any existing Counselor assignment. |
| Assignment of an already-owned Lead | Routed to separate Reassign Lead; exact UC-ID and handoff UI TBD. |
| Assignment queue | Every unassigned Lead within the Manager's authorized scope remains in the queue until a Manager assigns it. The queue is ordered oldest first. No automatic distribution or workload-balancing algorithm is used. |
| Notifications | Whether the assigned Counselor receives an in-app/email notification is TBD. |
| Assignment audit history | Specific logging, audit fields, and retention rules for Lead assignments are TBD. |
| Task/appointment ownership | Behavior on assignment is not defined by the Vision; TBD. |
| Detailed FR-IDs | Not provided in the PA3 Vision; mapping remains TBD. |
