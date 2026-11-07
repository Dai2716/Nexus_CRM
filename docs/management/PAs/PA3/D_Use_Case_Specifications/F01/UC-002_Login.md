# Use-Case Specification: UC-002 — Login
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 |
| Primary actor | Manager or Counselor |
| Related functional requirements | FR-020 — Login, account status, scoped session, and lockout |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how a Manager or Counselor signs in to Nexus CRM using an email address and password to access functions and data permitted for their role, team, and ownership scope.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:** Manager or Counselor — a registered staff member who wants to access the system.
- **Supporting actors / external systems:** None.

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Nexus CRM is available through a supported web browser.
- The actor has a registered account.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The actor opens the Nexus CRM login page.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Opens the Nexus CRM login page.
2. **System:** Displays the email and password fields.
3. **Actor:** Enters their email address and password, then submits the login form.
4. **System:** Validates the credentials and checks the account status.
5. **System:** Establishes an authenticated session and determines the actor's role and access scope.
6. **System:** Opens the interface for the actor's role and grants access only to permitted functions and data.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Incorrect password
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 4.
1. **System:** Detects that the password is incorrect for the submitted account.
2. **System:** Rejects the login attempt, displays an incorrect-password message, does not create or retain an authenticated session, and increments the consecutive failed-password count for that account.
3. **System:** On the fifth consecutive incorrect password, temporarily blocks login for that account for one hour. This lockout does not change the account's active/deactivated status.
4. **Actor:** May correct the password and try again if the account is not locked.
- **Resolution:** Before the fifth consecutive failure, the actor may retry. After the fifth, follow Alternative 6.2. A successful login resets the failed-password count.

### 6.2 Account temporarily locked after repeated incorrect passwords
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 4 or Alternative 6.1 after the fifth consecutive incorrect password.
1. **System:** Determines that the account is within its one-hour lockout period.
2. **System:** Does not continue credential authentication or create a session for that account.
3. **System:** Informs the user that login is temporarily unavailable and indicates the lockout expiry time.
- **Resolution:** One hour after the fifth incorrect password, the lockout expires and the failed-password count resets; the user may try again.

### 6.3 Counselor account is deactivated
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 4.
1. **System:** Detects that the Counselor account is deactivated.
2. **System:** Denies access and does not create or retain an authenticated session.
3. **System:** Displays a notice that the account is deactivated and allows the user to select a Manager.
4. **Actor:** Selects a Manager and chooses the email option.
5. **System:** Opens the user's default email application using a `mailto` link addressed to the selected Manager, so the user can request account reactivation.
6. **Manager:** Reviews the request and, if appropriate, reactivates the Counselor account through account management. The user cannot reactivate their own account.

**Rule:** Manager accounts cannot be deactivated. Only Managers can deactivate or reactivate Counselor accounts.

### 6.4 Authentication service unavailable
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 4.
1. **System:** Cannot complete authentication because the authentication service is unavailable.
2. **System:** Reports that login could not be completed and does not create or retain an authenticated session.
3. **Actor:** May try again later.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The actor has an authenticated session.
- The actor can access only the functions and data permitted for their role, team, and ownership scope.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- No authenticated session is created or retained if authentication fails.
- The system does not grant access to data outside the actor's permitted role, team, or ownership scope.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| ID | Requirement |
|---|---|
| NFR-001 | The login interface must meet WCAG 2.1 AA. |
| NFR-002 | The server response time for login, as a CRM operation, has a p95 target of no more than 2 seconds under the specified test conditions. |
| NFR-003 | Access controls must prevent passwords, tokens, or other secrets from being exposed in logs or error messages. |
| NFR-004 | The application supports the current stable and immediately preceding major releases of Google Chrome and Microsoft Edge on Windows 10/11; core workflows must have no browser-specific blocking error at 1280×720 and 1920×1080. |
| BR-F01-01 | Manager accounts cannot be deactivated. Only Managers can deactivate or reactivate Counselor accounts. |
| BR-F01-02 | Five consecutive incorrect passwords temporarily block login for that account for one hour; this is a login lockout, not account deactivation. |

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case has no extension points. Logout is an independent use case, not an `include` or `extend` relationship.

| Related use case | Relationship | Notes |
|---|---|---|
| F01/UC-003 — Logout | Independent use case | Available after the actor has signed in. |

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The UI evidence below includes a dedicated PNG for each listed validation, authorization, conflict, and persistence outcome so the result is visible in the prototype.

| Screen ID | Screen name | Flow step(s) / branch | PNG preview | PNG file |
|---|---|---|---|---|
| UI-01 | Login Form | Basic steps 1–4; alternative flow 6.1 before lockout | [Open PNG](../Prototypes/F01/UC-002/UI-01_Login-Form.png) | [PNG preview](../Prototypes/F01/UC-002/UI-01_Login-Form.png) |
| UI-02 | Login Lockout | Alternative flows 6.1–6.2 | [Open PNG](../Prototypes/F01/UC-002/UI-02_Login-Lockout.png) | [PNG preview](../Prototypes/F01/UC-002/UI-02_Login-Lockout.png) |
| UI-03 | Deactivated Account | Alternative flow 6.3 | [Open PNG](../Prototypes/F01/UC-002/UI-03_Deactivated-Account.png) | [PNG preview](../Prototypes/F01/UC-002/UI-03_Deactivated-Account.png) |
| UI-04 | Manager Workspace | Basic steps 5–6 — Manager | [Open PNG](../Prototypes/F01/UC-002/UI-04_Manager-Workspace.png) | [PNG preview](../Prototypes/F01/UC-002/UI-04_Manager-Workspace.png) |
| UI-05 | Counselor Workspace | Basic steps 5–6 — Counselor | [Open PNG](../Prototypes/F01/UC-002/UI-05_Counselor-Workspace.png) | [PNG preview](../Prototypes/F01/UC-002/UI-05_Counselor-Workspace.png) |
| UI-06 | Incorrect Credentials | Alternative flow 6.1 | [Open PNG](../Prototypes/F01/UC-002/UI-06_Incorrect-Credentials.png) | [PNG preview](../Prototypes/F01/UC-002/UI-06_Incorrect-Credentials.png) |
| UI-07 | Authentication Service Unavailable | Alternative flow 6.4 | [Open PNG](../Prototypes/F01/UC-002/UI-07_Authentication-Service-Unavailable.png) | [PNG preview](../Prototypes/F01/UC-002/UI-07_Authentication-Service-Unavailable.png) |
### PNG screen previews
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

![UI-01 — Login Form](../Prototypes/F01/UC-002/UI-01_Login-Form.png)
![UI-02 — Login Lockout](../Prototypes/F01/UC-002/UI-02_Login-Lockout.png)
![UI-03 — Deactivated Account](../Prototypes/F01/UC-002/UI-03_Deactivated-Account.png)
![UI-04 — Manager Workspace](../Prototypes/F01/UC-002/UI-04_Manager-Workspace.png)
![UI-05 — Counselor Workspace](../Prototypes/F01/UC-002/UI-05_Counselor-Workspace.png)

![UI-06 — Incorrect Credentials](../Prototypes/F01/UC-002/UI-06_Incorrect-Credentials.png)
![UI-07 — Authentication Service Unavailable](../Prototypes/F01/UC-002/UI-07_Authentication-Service-Unavailable.png)

## 11. Open questions / glossary
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Question | Current answer / status |
|---|---|
| Is password recovery available? | No. |
| Is there a limit on incorrect login attempts? | After five consecutive incorrect passwords for an account, login is blocked for one hour; successful login or expiry resets the counter. |
