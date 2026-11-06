# Use-Case Specification: UC-005 — Edit Staff Account
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 (draft) |
| Primary actor | Manager |
| Related functional requirements | F01 — Authentication & Account Management; detailed FR-ID pending PA3 Vision |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

This use case describes how an authorized Manager updates the manager-controlled fields of an existing Counselor account within their management scope. The Manager may change only the Counselor's role and access permissions, team membership, and account status. Personal profile information is managed by the account holder through F01/UC-004 — Update Personal Profile. A user may choose an initial role during public registration, but only a Manager may change an existing Counselor account to Manager. Manager accounts cannot be deactivated; Managers may deactivate or reactivate Counselor accounts.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Primary actor:** Manager — wants to update an existing staff account within the authorized scope.
- **Supporting actors / external systems:** None.
## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- The Manager is authenticated in Nexus CRM.
- The Manager has permission to manage the target staff account within the authorized scope.
- The target account exists and has the Counselor role.
- The application is accessible.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The Manager chooses to edit an existing staff account.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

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
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The following flows are proposed for requirements review; the Vision does not define their exact interface messages or all validation rules.

### 6.1 Target account is not found
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 4.
1. **System:** Cannot find the selected staff account.
2. **System:** Does not open an editable account record and displays an appropriate error.
- **Resolution:** End without changes; the Manager may return to the staff-account list at step 2.

### 6.2 Manager lacks permission for the account or requested change
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 4 or step 6.
1. **System:** Determines that the account or requested change is outside the Manager's authorized scope.
2. **System:** Denies access or rejects the update without disclosing protected information.
- **Resolution:** End without changes. This also applies if a Counselor attempts this Manager-only operation.

### 6.3 Attempt to modify a field outside the Manager's scope
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 6.
1. **System:** Detects a request to change personal profile information, or to deactivate a Manager account.
2. **System:** Rejects the out-of-scope change. Personal profile information remains under the account holder's control, and Manager accounts remain active.
3. **System:** Informs the Manager which fields can be changed through this workflow.
- **Resolution:** The Manager may remove the rejected change and submit permitted role/permission, team-membership, or Counselor-status changes.

### 6.4 Invalid or missing field values
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 6.
1. **System:** Detects a value that violates an agreed field validation rule.
2. **System:** Identifies the affected field and presents an appropriate validation message.
3. **Actor:** Corrects the value and submits the form again.
- **Resolution:** Rejoin basic flow at step 5; if the Manager abandons the operation, end without changes.

### 6.5 Manager cancels editing
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 5, before submission.
1. **Actor:** Cancels editing or leaves the form without submitting changes.
2. **System:** Does not save the unsent modifications.
- **Resolution:** End without changes.

### 6.6 Account changes concurrently or becomes unavailable
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 6 or step 7.
1. **System:** Detects that the selected account has changed or is no longer available for the requested update.
2. **System:** Rejects the conflicting operation and displays an appropriate message.
3. **Actor:** May reload the account and review the latest data.
- **Resolution:** Return to step 3 or end without applying the conflicting update. **Proposed:** the precise conflict policy is not specified in Vision.

### 6.7 Save or service failure
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 7.
1. **System:** Cannot complete the account update because of a persistence or service error.
2. **System:** Does not report success and presents an appropriate error message without exposing sensitive information.
3. **Actor:** May retry after verifying the current account state.
- **Resolution:** Return to step 3 or end without a confirmed update. Any partially applied state must be investigated; the exact transaction behavior for account editing is not specified in Vision.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- The authorized changes to the selected staff account are saved and can be retrieved.
- The updated account remains subject to the agreed role, team, and record-level access restrictions.
- Applicable staff and permission changes have the required audit record under NFR07.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- An unauthorized or invalid update is not accepted.
- If the operation is cancelled before submission, no submitted account change is made.
- The system does not claim a successful update when persistence has not been confirmed.
- Sensitive account and credential information is not exposed in errors or logs.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **NFR01 — Accessibility:** Core staff workflows must conform to WCAG 2.1 Level AA; applicable forms, messages, and dialogs must support keyboard navigation and accessible labels.
- **NFR02 — Performance:** Standard CRM write operations have a p95 server response target of no more than 2 seconds under the specified test conditions; applicability to this specific staff-account edit operation should be confirmed during test planning.
- **NFR03 — Security and access control:** Only authorized Managers may change a Counselor's role/access permissions, team membership, or account status within their management scope. Counselors manage their own personal profile information. Unauthorized role or ownership escalation is denied; authorized Manager role assignment is permitted. Passwords, secrets, and session tokens must not appear in logs or client-visible errors.
- **NFR04 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **NFR07 — Auditability:** Staff and permission changes are audited with actor, action, affected record ID, and offset-aware Asia/Ho_Chi_Minh timestamp; audit access is restricted.
- **Editable fields and validation rules:** Not specified in Vision; must be confirmed before final acceptance criteria and UI design.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Related workflow — authenticate Manager | Preconditions | F01/UC-002 — Login | The Manager must be authenticated before editing an account. |
| Related workflow — account registration | Staff-account management | F01/UC-001 — Register | A person creates an account and selects an initial role; Manager-created account creation is out of scope. |
| N/A — F01 staff-account action | Basic flow step 5 | Deactivate / Reactivate Counselor Account | Manager changes Counselor account status within this staff-account management workflow; Manager accounts cannot be deactivated. |

No formal `include`, `extend`, or generalization relationship is defined by Vision for this use case.

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The UI evidence below includes a dedicated SVG for each listed validation, authorization, conflict, and persistence outcome so the result is visible in the prototype.

| Screen ID | Screen name | Flow step(s) / branch | SVG preview | Editable prototype source |
|---|---|---|---|---|
| UI-01 | Staff Account List | Basic steps 1–3 | [Open SVG](../Assets/Prototypes/F01/UC-005/UI-01_Staff-Account-List.svg) | [SVG source](../Assets/Prototypes/F01/UC-005/UI-01_Staff-Account-List.svg) |
| UI-02 | Edit Counselor Account | Basic steps 4–6; alternative flows 6.3–6.5 | [Open SVG](../Assets/Prototypes/F01/UC-005/UI-02_Edit-Counselor-Account.svg) | [SVG source](../Assets/Prototypes/F01/UC-005/UI-02_Edit-Counselor-Account.svg) |
| UI-03 | Account Update Result | Basic steps 7–8 | [Open SVG](../Assets/Prototypes/F01/UC-005/UI-03_Account-Update-Result.svg) | [SVG source](../Assets/Prototypes/F01/UC-005/UI-03_Account-Update-Result.svg) |
| UI-04 | Staff Account Validation / Restricted Fields | Alternative flows 6.3–6.4 | [Open SVG](../Assets/Prototypes/F01/UC-005/UI-04_Staff-Account-Validation.svg) | [SVG source](../Assets/Prototypes/F01/UC-005/UI-04_Staff-Account-Validation.svg) |
| UI-05 | Staff Account Not Found | Alternative flow 6.1 | [Open SVG](../Assets/Prototypes/F01/UC-005/UI-05_Staff-Account-Not-Found.svg) | [SVG source](../Assets/Prototypes/F01/UC-005/UI-05_Staff-Account-Not-Found.svg) |
| UI-06 | Staff Account Access Denied | Alternative flow 6.2 | [Open SVG](../Assets/Prototypes/F01/UC-005/UI-06_Staff-Account-Access-Denied.svg) | [SVG source](../Assets/Prototypes/F01/UC-005/UI-06_Staff-Account-Access-Denied.svg) |
| UI-07 | Concurrent Account Change | Alternative flow 6.6 | [Open SVG](../Assets/Prototypes/F01/UC-005/UI-07_Staff-Account-Conflict.svg) | [SVG source](../Assets/Prototypes/F01/UC-005/UI-07_Staff-Account-Conflict.svg) |
| UI-08 | Staff Account Save Failure | Alternative flow 6.7 | [Open SVG](../Assets/Prototypes/F01/UC-005/UI-08_Staff-Account-Save-Failure.svg) | [SVG source](../Assets/Prototypes/F01/UC-005/UI-08_Staff-Account-Save-Failure.svg) |
### SVG screen previews

![UI-01 — Staff Account List](../Assets/Prototypes/F01/UC-005/UI-01_Staff-Account-List.svg)
![UI-02 — Edit Counselor Account](../Assets/Prototypes/F01/UC-005/UI-02_Edit-Counselor-Account.svg)
![UI-03 — Account Update Result](../Assets/Prototypes/F01/UC-005/UI-03_Account-Update-Result.svg)

![UI-04 — Staff Account Validation / Restricted Fields](../Assets/Prototypes/F01/UC-005/UI-04_Staff-Account-Validation.svg)
![UI-05 — Staff Account Not Found](../Assets/Prototypes/F01/UC-005/UI-05_Staff-Account-Not-Found.svg)
![UI-06 — Staff Account Access Denied](../Assets/Prototypes/F01/UC-005/UI-06_Staff-Account-Access-Denied.svg)
![UI-07 — Concurrent Account Change](../Assets/Prototypes/F01/UC-005/UI-07_Staff-Account-Conflict.svg)
![UI-08 — Staff Account Save Failure](../Assets/Prototypes/F01/UC-005/UI-08_Staff-Account-Save-Failure.svg)

## 11. Key clarification questions and confirmed answers
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Question | Confirmed answer / source |
|---|---|
| Which fields may a Manager change on a Counselor account? | Only role/access permissions, team membership, and account status. Personal profile details are edited by the account holder. Confirmed by the team. |
| Who can create an account and select its initial role? | Public registration is allowed; the registrant selects the initial role. Manager-created account creation is removed from scope. Confirmed by the team. |
| Which account statuses may a Manager change? | Managers may deactivate/reactivate Counselor accounts. Manager accounts cannot be deactivated. Confirmed by Vision F01 and the team. |
