# Use-Case Specification: UC-001 — Manage Teams
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.2 / 2026-11-06 |
| Primary actor | Manager |
| Related functional requirements | FR-024 — Team lifecycle and atomic disbandment |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case allows a Manager to create, edit, and disband counseling teams within their authorized management scope. Creating a team requires a team code and team name; description is optional. A Manager may edit all team information, including initiating membership changes; however, changing a Counselor's team membership is carried out through F01/UC-005 — Edit Staff Account (F01), rather than repeating that workflow here. Disbanding a team sets its status to **Disbanded**, preserves its history, and stops the team from operating. Counselors and Leads associated with the team lose their team association, but each Lead **retains its assigned Counselor**, if any.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:** Manager — manages teams within their authorized scope.
- **Supporting actors / external systems:** Nexus CRM system — validates authorization, stores team information, and applies the confirmed disbandment rules. No external system is specified.
- **Affected actor:** Counselor — may lose team membership when a team is disbanded or have membership updated through UC-005.

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The Manager is authenticated and authorized to manage teams.
- For editing or disbanding, the target team exists within the Manager's authorized management scope.
- For disbanding, the target team is active. A Disbanded team cannot be edited or reactivated; create a new team to resume operations.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The Manager initiates one of the following actions: **Create Team**, **Edit Team**, or **Disband Team**. The exact navigation controls are not specified in the Vision Document.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The three flows below are **alternative successful operations** within Manage Teams; they are not steps to perform consecutively.

### 5.1 Create Team
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Initiates Create Team.
2. **System:** Verifies that the Manager may create a team within the applicable management scope.
3. **System:** Requests a team code and team name, and offers an optional description.
4. **Actor:** Enters the required information and submits the request.
5. **System:** Checks that the required fields are provided, the operation is authorized, and the team code and team name are not already used by another team.
6. **System:** Creates the team within the Manager's authorized scope.
7. **System:** Confirms successful creation.

### 5.2 Edit Team
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Selects a team within their management scope and initiates Edit Team.
2. **System:** Verifies that the Manager is authorized to edit the selected team.
3. **System:** Presents the team's current information.
4. **Actor:** Changes the intended team information and submits the update.
5. **System:** Validates the submitted changes and authorization scope, including that any updated team code or team name is not already used by another team.
6. **System:** Saves the permitted team-information changes.
7. **System:** Confirms successful editing.

**Membership boundary:** If the Manager wants to change which team a Counselor belongs to, that operation is performed through **F01/UC-005 — Edit Staff Account**. Manage Teams may direct the Manager to UC-005 but does not duplicate its update steps.

### 5.3 Disband Team
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Selects an active team within their management scope and initiates Disband Team.
2. **System:** Verifies that the Manager is authorized to disband the selected team.
3. **Actor:** Submits the disbandment request.
4. **System:** Displays a confirmation dialog describing the effects: team deactivation, Counselor and Lead team-association removal, preservation of Lead ownership, task closure, future appointment cancellation, and workload snapshot capture.
5. **Actor:** Confirms the disbandment.
6. **System:** Captures the final workload snapshot immediately before applying any disbandment changes, using the per-Counselor metrics and team totals defined in F02/UC-004.
7. **System:** Atomically marks the team **Disbanded**, removes its team association from its Counselors and Leads, keeps Counselors active without a team, and preserves existing Lead-to-Counselor assignments.
8. **System:** As part of the same transaction, sets all open tasks associated with the team to **Closed**, sets all future appointments to **Cancelled** with reason **Team disbanded**, retains their history, and records the team-change audit event.
9. **System:** Confirms successful disbandment.

**Confirmed rule:** Disbandment is permitted even when the team has Counselors or Leads. Neither the team nor its history is permanently deleted. A Lead becomes unassigned **to a team**, not necessarily unassigned **to a Counselor**.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Insufficient permission or team outside management scope
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Create step 2; Edit step 2; Disband step 2 or step 7.
1. **System:** Determines that the Manager lacks permission for the requested action or target team.
2. **System:** Rejects the operation without changing team information or associations.
- **Resolution:** End the operation. The system displays an access-denied message.

### 6.2 Missing required team information
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Create step 5.
1. **System:** Detects that the team code or team name is missing.
2. **System:** Rejects the submission and identifies the missing required information.
3. **Actor:** May complete the information and submit again.
- **Resolution:** Return to Create step 4 if corrected; otherwise no team is created.

### 6.3 Team code or name is already in use
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Create step 5 or Edit step 5.
1. **System:** Detects that the submitted team code or team name is already used by another team.
2. **System:** Rejects the create or edit request, identifies the duplicate field, and makes no change.
3. **Actor:** May provide a different code or name and submit again.
- **Resolution:** Rejoin Create step 4 or Edit step 4 after correction; otherwise end without applying the requested change.

### 6.4 Counselor membership change requested
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Edit step 4.
1. **Actor:** Requests a change to a Counselor's team membership.
2. **System:** Routes the membership operation to **F01/UC-005 — Edit Staff Account (F01)**.
3. **System:** Reflects the resulting membership information after UC-005 completes, when the team is viewed again.
- **Resolution:** The membership update is governed by UC-005; Manage Teams does not independently repeat it.

### 6.5 Team not found or unavailable for the requested action
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Edit step 1 or Disband step 1.
1. **System:** Cannot identify an eligible target team.
2. **System:** Does not change team information or associations.
- **Resolution:** End the operation. A Disbanded team is read-only and cannot be reactivated; create a new team to resume operations.

### 6.6 Manager cancels before submission
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Before Create step 4, Edit step 4, or Disband step 5.
1. **Actor:** Cancels or abandons the operation before submitting it.
2. **System:** Does not apply unsubmitted changes.
- **Resolution:** End the operation.

### 6.7 System processing or persistence failure
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Create step 6; Edit step 6; Disband steps 6–8.
1. **System:** Encounters a failure while processing the requested change.
2. **System:** Does not display a success confirmation without verifying completion.
3. **System:** Reports a failure without exposing sensitive implementation details.
- **Resolution:** For Create Team or Edit Team, the system does not report success until persistence is confirmed. Disband Team is atomic: if any team, membership, Lead, task, appointment, snapshot, or audit update fails, the operation rolls back, the team remains active, and no snapshot is retained. The Manager may retry after checking current state.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Create Team:** A new team exists with the submitted team code and team name, and optional description, within the Manager's authorized scope.
- **Edit Team:** Authorized team-information changes are saved. Counselor membership changes, if requested, are handled by UC-005.
- **Disband Team:** The team is **Disbanded** and inactive; its history and final pre-processing workload snapshot remain available to authorized Managers. Associated Counselors and Leads no longer belong to that team. Counselors remain active and may be assigned to another team later through F01/UC-005. **Every Lead retains its existing Counselor assignment, if any.** All open tasks are **Closed** and future appointments are **Cancelled** with reason **Team disbanded**; their records and history are retained.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Unauthorized operations do not change team information or associations.
- A team is not successfully created when required creation information is missing.
- Unsubmitted changes are not applied.
- A failed operation is not reported as successful. Disbandment failures roll back the team status, associations, task/appointment changes, audit event, and snapshot together.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **NFR-001 — Accessibility:** Follow the Vision's WCAG 2.1 AA accessibility target.
- **NFR-002 — Performance:** Standard CRM read/write operations are subject to the Vision's p95 ≤ 2 seconds target under specified test conditions. Multi-record disbandment is a single atomic operation; performance is measured as a standard CRM write operation under the Vision test conditions.
- **NFR-003 — Authorization and security:** Enforce Manager-only team management within authorized scope; do not expose secrets, passwords, or session tokens in logs or client-facing errors.
- **NFR-004 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **F02 business rule:** Disbandment requires Manager confirmation and captures the final workload snapshot immediately before processing. The operation is atomic. It sets the team to **Disbanded**, removes team associations from Counselors and Leads, keeps Counselors active for later assignment through F01/UC-005, **preserves Lead-to-Counselor assignments**, closes open tasks, cancels future appointments with reason **Team disbanded**, retains history, and writes a restricted audit event.
- **F01 / UC-005 workflow boundary:** Counselor team-membership changes are executed through UC-005.
- **Audit rule:** Record team creation, editing, and disbandment with Manager actor ID, action, team ID, changed fields or disbandment outcome, and an offset-aware Asia/Ho_Chi_Minh timestamp. Restrict access to authorized Managers.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Related workflow — membership change | Edit step 4; Alternative 6.4 | F01/UC-005 — Edit Staff Account (F01) | Counselor team-membership changes are performed through UC-005, without duplicating the workflow here. |
| Related workflow — Lead assignment | Disband steps 6–7 | F03/UC-008 — Assign/Reassign Leads | Disbandment removes the team association but preserves any current Counselor assignment. An unassigned Lead remains in the queue for F03/UC-008; a Lead with an existing owner can later be transferred through F03/UC-008. |
| Authorization dependency | Create step 2; Edit step 2; Disband step 2 | F01 — Authentication & Account Management | Manager permissions and management scope are checked before team changes. |

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The PNG previews below show the UI prototypes for team listing, creation, editing, disbandment, and the membership handoff to F01/UC-005.

| Screen ID | Screen name | Flow step(s) / branch | PNG preview | PNG file |
|---|---|---|---|---|
| UI-01 | Team List | Create 1; Edit 1; Disband 1; alternatives 6.1 and 6.5 | [Open PNG](../Prototypes/F02/UC-001/UI-01_Team-List.png) | [PNG preview](../Prototypes/F02/UC-001/UI-01_Team-List.png) |
| UI-02 | Create Team | Create 2–5; alternatives 6.2–6.3 and 6.6–6.7 | [Open PNG](../Prototypes/F02/UC-001/UI-02_Create-Team.png) | [PNG preview](../Prototypes/F02/UC-001/UI-02_Create-Team.png) |
| UI-03 | Edit Team | Edit 2–5; alternatives 6.2–6.3 and 6.6–6.7 | [Open PNG](../Prototypes/F02/UC-001/UI-03_Edit-Team.png) | [PNG preview](../Prototypes/F02/UC-001/UI-03_Edit-Team.png) |
| UI-04 | Confirm Team Disbandment | Disband 2–9; alternatives 6.1 and 6.6–6.7 | [Open PNG](../Prototypes/F02/UC-001/UI-04_Confirm-Team-Disbandment.png) | [PNG preview](../Prototypes/F02/UC-001/UI-04_Confirm-Team-Disbandment.png) |
| UI-05 | Edit Team Member Account | Alternative flow 6.4; handoff to F01/UC-005 | [Open PNG](../Prototypes/F02/UC-001/UI-05_Edit-Team-Member-Account.png) | [PNG preview](../Prototypes/F02/UC-001/UI-05_Edit-Team-Member-Account.png) |
| UI-06 | Team Required-Field Validation | Alternative flow 6.2 | [Open PNG](../Prototypes/F02/UC-001/UI-06_Team-Required-Fields.png) | [PNG preview](../Prototypes/F02/UC-001/UI-06_Team-Required-Fields.png) |
| UI-07 | Duplicate Team Code or Name | Alternative flow 6.3 | [Open PNG](../Prototypes/F02/UC-001/UI-07_Duplicate-Team-Code-Or-Name.png) | [PNG preview](../Prototypes/F02/UC-001/UI-07_Duplicate-Team-Code-Or-Name.png) |
| UI-08 | Team Access / Not Found | Alternative flows 6.1 and 6.5 | [Open PNG](../Prototypes/F02/UC-001/UI-08_Team-Access-Or-Not-Found.png) | [PNG preview](../Prototypes/F02/UC-001/UI-08_Team-Access-Or-Not-Found.png) |
| UI-09 | Team Save or Disband Failure | Alternative flow 6.7 | [Open PNG](../Prototypes/F02/UC-001/UI-09_Team-Save-Or-Disband-Failure.png) | [PNG preview](../Prototypes/F02/UC-001/UI-09_Team-Save-Or-Disband-Failure.png) |
### PNG screen previews
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

![UI-01 — Team List](../Prototypes/F02/UC-001/UI-01_Team-List.png)
![UI-02 — Create Team](../Prototypes/F02/UC-001/UI-02_Create-Team.png)
![UI-03 — Edit Team](../Prototypes/F02/UC-001/UI-03_Edit-Team.png)
![UI-04 — Confirm Team Disbandment](../Prototypes/F02/UC-001/UI-04_Confirm-Team-Disbandment.png)
![UI-05 — Edit Team Member Account](../Prototypes/F02/UC-001/UI-05_Edit-Team-Member-Account.png)

![UI-06 — Team Required-Field Validation](../Prototypes/F02/UC-001/UI-06_Team-Required-Fields.png)
![UI-07 — Duplicate Team Code or Name](../Prototypes/F02/UC-001/UI-07_Duplicate-Team-Code-Or-Name.png)
![UI-08 — Team Access / Not Found](../Prototypes/F02/UC-001/UI-08_Team-Access-Or-Not-Found.png)
![UI-09 — Team Save or Disband Failure](../Prototypes/F02/UC-001/UI-09_Team-Save-Or-Disband-Failure.png)

## 11. Open questions / glossary (optional)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term / question | Definition / owner / status |
|---|---|
| Team code | Required; 3–20 uppercase letters, numbers, or hyphens after trimming. Unique across active and Disbanded teams, compared case-insensitively. May be edited if the new value is unique. |
| Team name | Required; 2–100 characters after trimming. Unique across active and Disbanded teams, compared case-insensitively. |
| Description | Optional; maximum 500 characters. |
| Editable information | Manager may edit all team information, including initiating member changes; actual Counselor membership updates occur in UC-005. Confirmed. |
| Management scope | Manager can manage only teams within their authorized scope. A newly created team is assigned to the creating Manager's authorized management scope. |
| Disbanded | Status of a dissolved team; team is inactive and its history is retained. Confirmed. |
| Counselor after disbandment | Counselor remains active without a team; the Manager may assign them to another team later through UC-005. Confirmed by the team. |
| Lead after disbandment | No longer belongs to the disbanded team but **keeps its assigned Counselor**, if any. Confirmed. |
| Open tasks and appointments | On disbandment, all open tasks are set to **Closed**; all future appointments are set to **Cancelled** with reason **Team disbanded**. Records/history are retained. |
| Disbandment transaction | Atomic. Any failure rolls back the status change, association changes, task/appointment changes, audit event, and final workload snapshot. |
| Editing/reactivating Disbanded teams | Disbanded teams are read-only and cannot be reactivated. Create a new team to resume operations. |
| Disband confirmation UI | Required; confirmation lists the business effects before the Manager confirms. |
| Team-event audit | Record Manager actor ID, action, team ID, changed fields or disbandment outcome, and offset-aware Asia/Ho_Chi_Minh timestamp; restrict access to authorized Managers. |
| Vision traceability | FR-024 covers team create/edit/disband, atomic disbandment, the final workload snapshot, preserved Lead ownership/history, task closure, appointment cancellation, and audit. |
