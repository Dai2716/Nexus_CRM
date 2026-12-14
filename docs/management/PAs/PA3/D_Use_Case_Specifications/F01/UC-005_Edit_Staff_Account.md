# Use-Case Specification: UC-005 — Edit Staff Account
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 |
| Primary actor | Manager |
| Related functional requirements | FR-023 — Manager updates to Counselor role/access, team, and status |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how an authorized Manager updates the manager-controlled fields of an existing Counselor account within their management scope. The Manager may change only the Counselor's role and access permissions, team membership, and account status. Personal profile information is managed by the account holder through F01/UC-004 — Update Personal Profile. A user may choose an initial role during public registration, but only a Manager may change an existing Counselor account to Manager. Manager accounts cannot be deactivated; Managers may deactivate or reactivate Counselor accounts.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:** Manager — wants to update an existing staff account within the authorized scope.
- **Supporting actors / external systems:** None.
## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The Manager is authenticated in Nexus CRM.
- The Manager has permission to manage the target staff account within the authorized scope.
- The target account exists and has the Counselor role.
- The application is accessible.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The Manager chooses to edit an existing staff account.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Opens the staff-account management function.
2. **System:** Displays staff accounts accessible within the Manager's authorized scope.
3. **Actor:** Selects an existing staff account and requests to edit it.
4. **System:** Verifies access to the selected Counselor account and displays only manager-controlled fields: role and access permissions, team membership, and account status.
5. **Actor:** Changes one or more permitted manager-controlled fields and submits the changes.
6. **System:** Validates the requested role, permission, team-membership, and account-status changes against the Manager's authorization and the account-status rules. Personal profile fields are not editable in this workflow.
7. **System:** Saves the authorized role, permission, team-membership, or account-status changes and records the required audit event, including the actor, action, affected record, and timestamp.
8. **System:** Displays a successful update confirmation and the updated account information.

**Specification status:** The team limits Manager edits to Counselor role/access permissions, team membership, and account status. Personal profile details remain user-managed. Public registration may select an initial role; subsequent Counselor-to-Manager promotion is Manager-controlled. Only Counselor accounts can be deactivated or reactivated.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The following flows define the final staff-account behavior. Field validation follows the account schema; the system reports the affected field without saving invalid values.

### 6.1 Target account is not found
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 4.
1. **System:** Cannot find the selected staff account.
2. **System:** Does not open an editable account record and displays an appropriate error.
- **Resolution:** End without changes; the Manager may return to the staff-account list at step 2.

### 6.2 Manager lacks permission for the account or requested change
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 4 or step 6.
1. **System:** Determines that the account or requested change is outside the Manager's authorized scope.
2. **System:** Denies access or rejects the update without disclosing protected information.
- **Resolution:** End without changes. This also applies if a Counselor attempts this Manager-only operation.

### 6.3 Attempt to modify a field outside the Manager's scope
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6.
1. **System:** Detects a request to change personal profile information, or to deactivate a Manager account.
2. **System:** Rejects the out-of-scope change. Personal profile information remains under the account holder's control, and Manager accounts remain active.
3. **System:** Informs the Manager which fields can be changed through this workflow.
- **Resolution:** The Manager may remove the rejected change and submit permitted role/permission, team-membership, or Counselor-status changes.

### 6.4 Invalid or missing field values
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6.
1. **System:** Detects a value that violates an agreed field validation rule.
2. **System:** Identifies the affected field and presents an appropriate validation message.
3. **Actor:** Corrects the value and submits the form again.
- **Resolution:** Rejoin basic flow at step 5; if the Manager abandons the operation, end without changes.

### 6.5 Manager cancels editing
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 5, before submission.
1. **Actor:** Cancels editing or leaves the form without submitting changes.
2. **System:** Does not save the unsent modifications.
- **Resolution:** End without changes.

### 6.6 Account changes concurrently or becomes unavailable
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6 or step 7.
1. **System:** Detects that the selected account has changed or is no longer available for the requested update.
2. **System:** Rejects the conflicting operation and displays an appropriate message.
3. **Actor:** May reload the account and review the latest data.
- **Resolution:** Return to step 3 or end without applying the conflicting update. The update uses an expected account version. A stale request is rejected without overwriting newer values; the Manager reloads and reviews the current account before retrying.

### 6.7 Save or service failure
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 7.
1. **System:** Cannot complete the account update because of a persistence or service error.
2. **System:** Does not report success and presents an appropriate error message without exposing sensitive information.
3. **Actor:** May retry after verifying the current account state.
- **Resolution:** Return to step 3 or end without a confirmed update. The transaction rolls back all requested field changes and audit updates; no partial account state is saved. The Manager may retry after confirming the current account values.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The authorized changes to the selected staff account are saved and can be retrieved.
- The updated account remains subject to the agreed role, team, and record-level access restrictions.
- Applicable staff and permission changes have the required audit record under NFR-007.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- An unauthorized or invalid update is not accepted.
- If the operation is cancelled before submission, no submitted account change is made.
- The system does not claim a successful update when persistence has not been confirmed.
- Sensitive account and credential information is not exposed in errors or logs.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **NFR-001 — Accessibility:** Core staff workflows must conform to WCAG 2.1 Level AA; applicable forms, messages, and dialogs must support keyboard navigation and accessible labels.
- **NFR-002 — Performance:** Standard CRM write operations have a p95 server response target of no more than 2 seconds under the specified test conditions; staff-account updates are included among standard CRM writes.
- **NFR-003 — Security and access control:** Only authorized Managers may change a Counselor's role/access permissions, team membership, or account status within their management scope. Counselors manage their own personal profile information. Unauthorized role or ownership escalation is denied; authorized Manager role assignment is permitted. Passwords, secrets, and session tokens must not appear in logs or client-visible errors.
- **NFR-004 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **NFR-007 — Auditability:** Staff and permission changes are audited with actor, action, affected record ID, and offset-aware Asia/Ho_Chi_Minh timestamp; audit access is restricted.
- **Editable fields and validation rules:** Only role/access permissions, active team membership, and Counselor account status are editable here. Validate against FR-023, Manager scope and the latest account version. Reject personal-profile fields and Manager deactivation; do not invent additional permission types.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Related workflow — authenticate Manager | Preconditions | F01/UC-002 — Login | The Manager must be authenticated before editing an account. |
| Related workflow — account registration | Staff-account management | F01/UC-001 — Register | A person creates an account and selects an initial role; Manager-created account creation is out of scope. |
| N/A — F01 staff-account action | Basic flow step 5 | Deactivate / Reactivate Counselor Account | Manager changes Counselor account status within this staff-account management workflow; Manager accounts cannot be deactivated. |

No formal `include`, `extend`, or generalization relationship is defined by Vision for this use case.

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The UI evidence below includes a dedicated PNG for each listed validation, authorization, conflict, and persistence outcome so the result is visible in the prototype.

| Screen ID | Screen name | Flow step(s) / branch | PNG preview | PNG file |
|---|---|---|---|---|
| UI-01 | Staff Account List | Basic steps 1–3 | [Open PNG](../Prototypes/F01/UC-005/UI-01_Staff-Account-List.png) | [PNG preview](../Prototypes/F01/UC-005/UI-01_Staff-Account-List.png) |
| UI-02 | Edit Counselor Account | Basic steps 4–6; alternative flows 6.3–6.5 | [Open PNG](../Prototypes/F01/UC-005/UI-02_Edit-Counselor-Account.png) | [PNG preview](../Prototypes/F01/UC-005/UI-02_Edit-Counselor-Account.png) |
| UI-03 | Account Update Result | Basic steps 7–8 | [Open PNG](../Prototypes/F01/UC-005/UI-03_Account-Update-Result.png) | [PNG preview](../Prototypes/F01/UC-005/UI-03_Account-Update-Result.png) |
| UI-04 | Staff Account Validation / Restricted Fields | Alternative flows 6.3–6.4 | [Open PNG](../Prototypes/F01/UC-005/UI-04_Staff-Account-Validation.png) | [PNG preview](../Prototypes/F01/UC-005/UI-04_Staff-Account-Validation.png) |
| UI-05 | Staff Account Not Found | Alternative flow 6.1 | [Open PNG](../Prototypes/F01/UC-005/UI-05_Staff-Account-Not-Found.png) | [PNG preview](../Prototypes/F01/UC-005/UI-05_Staff-Account-Not-Found.png) |
| UI-06 | Staff Account Access Denied | Alternative flow 6.2 | [Open PNG](../Prototypes/F01/UC-005/UI-06_Staff-Account-Access-Denied.png) | [PNG preview](../Prototypes/F01/UC-005/UI-06_Staff-Account-Access-Denied.png) |
| UI-07 | Concurrent Account Change | Alternative flow 6.6 | [Open PNG](../Prototypes/F01/UC-005/UI-07_Staff-Account-Conflict.png) | [PNG preview](../Prototypes/F01/UC-005/UI-07_Staff-Account-Conflict.png) |
| UI-08 | Staff Account Save Failure | Alternative flow 6.7 | [Open PNG](../Prototypes/F01/UC-005/UI-08_Staff-Account-Save-Failure.png) | [PNG preview](../Prototypes/F01/UC-005/UI-08_Staff-Account-Save-Failure.png) |
### PNG screen previews
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

![UI-01 — Staff Account List](../Prototypes/F01/UC-005/UI-01_Staff-Account-List.png)
![UI-02 — Edit Counselor Account](../Prototypes/F01/UC-005/UI-02_Edit-Counselor-Account.png)
![UI-03 — Account Update Result](../Prototypes/F01/UC-005/UI-03_Account-Update-Result.png)

![UI-04 — Staff Account Validation / Restricted Fields](../Prototypes/F01/UC-005/UI-04_Staff-Account-Validation.png)
![UI-05 — Staff Account Not Found](../Prototypes/F01/UC-005/UI-05_Staff-Account-Not-Found.png)
![UI-06 — Staff Account Access Denied](../Prototypes/F01/UC-005/UI-06_Staff-Account-Access-Denied.png)
![UI-07 — Concurrent Account Change](../Prototypes/F01/UC-005/UI-07_Staff-Account-Conflict.png)
![UI-08 — Staff Account Save Failure](../Prototypes/F01/UC-005/UI-08_Staff-Account-Save-Failure.png)

## 11. Key clarification questions and confirmed answers
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Question | Confirmed answer / source |
|---|---|
| Which fields may a Manager change on a Counselor account? | Only role/access permissions, team membership, and account status. Personal profile details are edited by the account holder. Confirmed by the team. |
| Who can create an account and select its initial role? | Public registration is allowed; the registrant selects the initial role. Manager-created account creation is removed from scope. Confirmed by the team. |
| Which account statuses may a Manager change? | Managers may deactivate/reactivate Counselor accounts. Manager accounts cannot be deactivated. Confirmed by Vision F01 and the team. |

## PA5 F02 lifecycle addendum — 2026-12-12

The PA5 team-disbandment decision supplements this historical use case for the F02 lifecycle
transition. When an Administrator disbands a team, F02 sets each Counselor assigned to that team
to `is_active = false` and `team_id = NULL` in the same atomic operation. The account and
membership history are retained. This system-triggered transition does not permit an active
Counselor without a team and does not alter the ordinary Manager account-edit rules above.

A deactivated Counselor may use the existing account and credential-verified membership-request
flow to request an active team. The account stays inactive and teamless until an active Manager
of the requested team approves; approval assigns the team and reactivates the account. A Manager
assigned to the disbanded team remains active and attached to that team for read-only history and
snapshot access.
