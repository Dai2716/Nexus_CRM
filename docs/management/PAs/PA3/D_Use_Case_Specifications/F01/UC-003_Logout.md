# Use-Case Specification: UC-003 — Logout
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 |
| Primary actor | Manager, Counselor |
| Related functional requirements | FR-021 — End the current session and redirect to Login |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how an authenticated Manager or Counselor signs out of Nexus CRM after completing their work. The intended outcome is to end the current authenticated session and prevent further access to protected CRM functions through that session.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:** Manager or Counselor — wants to end the current authenticated session.
- **Supporting actors / external systems:** None.

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The user has successfully signed in to Nexus CRM.
- The user has an active authenticated session.
- The user can access the application's Logout function.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The authenticated user selects the Logout function from the Nexus CRM interface.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Selects the Logout function from the application interface.
2. **System:** Receives the logout request.
3. **System:** Invalidates the user's current authenticated session.
4. **System:** Redirects the user to the Login page.
5. **System:** Displays the Login page and requires authentication before the user can access protected CRM functions again.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Session already expired
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 2.
1. **System:** Determines that the user's authenticated session is no longer valid.
2. **System:** Denies further access to protected CRM functions through that session.
3. **System:** Redirects the user to the Login page.
- **Resolution:** End the use case without requiring another logout operation.

### 6.2 Logout cannot be completed
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 2 or 3.
1. **System:** Cannot complete or confirm logout because the application is unavailable or an error occurs while ending the current session.
2. **System:** Displays an error message without exposing sensitive session information.
3. **Actor:** May retry when the application is available.
- **Resolution:** If the user does not retry, logout completion remains unconfirmed. The system does not claim that the current session has ended.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The current authenticated session has ended.
- The user cannot access protected CRM functions using the terminated session.
- The Login page is displayed.
- The user must authenticate again before accessing protected CRM functions.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The system does not report successful logout unless session termination is confirmed.
- Authorization checks remain enforced for all protected resources.
- No sensitive session information is exposed through error messages or application logs.
- If session invalidation cannot be confirmed, the final session state must be treated as unresolved until verified.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **NFR-001 — Accessibility:** Applicable logout controls and error states should satisfy the accessibility requirements of the staff interface.
- **NFR-003 — Security and access control:** The system must enforce access restrictions and protect session tokens and other secrets from disclosure.
- **NFR-004 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **Session handling:** Logout ends the current application session and subsequent access to protected functions requires authentication. Token handling is an implementation detail. Session lifetime and cross-device logout behavior are not specified in the Vision Document.
- **Performance:** No logout-specific response-time target is explicitly identified in the Vision Document.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| N/A — Related independent use case | Preconditions | F01/UC-002 — Login | The user must already be authenticated before initiating the normal Logout flow. |
| N/A — Related independent use case | After step 5 | F01/UC-002 — Login | The user may initiate a new Login operation to access Nexus CRM again. |

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The PNG previews below show the UI prototypes, covering the account-menu entry point, expired-session result, and logout-failure result.

| Screen ID | Screen name | Flow step(s) / branch | PNG preview | PNG file |
|---|---|---|---|---|
| UI-01 | Account Menu for Logout | Basic steps 1–3 | [Open PNG](../Prototypes/F01/UC-003/UI-01_Account-Menu-For-Logout.png) | [PNG preview](../Prototypes/F01/UC-003/UI-01_Account-Menu-For-Logout.png) |
| UI-02 | Session Expired Login | Alternative flow 6.1 | [Open PNG](../Prototypes/F01/UC-003/UI-02_Session-Expired-Login.png) | [PNG preview](../Prototypes/F01/UC-003/UI-02_Session-Expired-Login.png) |
| UI-03 | Logout Failure | Alternative flow 6.2 | [Open PNG](../Prototypes/F01/UC-003/UI-03_Logout-Failure.png) | [PNG preview](../Prototypes/F01/UC-003/UI-03_Logout-Failure.png) |

### PNG screen previews
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

![UI-01 — Account Menu for Logout](../Prototypes/F01/UC-003/UI-01_Account-Menu-For-Logout.png)
![UI-02 — Session Expired Login](../Prototypes/F01/UC-003/UI-02_Session-Expired-Login.png)
![UI-03 — Logout Failure](../Prototypes/F01/UC-003/UI-03_Logout-Failure.png)

## 11. Open questions / glossary (optional)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term / question | Definition / owner / status |
|---|---|
| Logout confirmation | Does the system require a confirmation dialog before logout? Not specified in Vision. |
| Session expiration | Does the system automatically log out inactive users? Not specified in Vision. |
| Multiple sessions | Does logout terminate only the current session or all sessions across devices? Not specified in Vision. |
| Logout failure | What user-visible behavior is required when logout completion cannot be confirmed? Not specified in Vision. |
| Post-logout destination | This specification redirects the user to Login. The Vision does not specify a separate post-logout destination rule. |
| Related requirement | F01 is the feature identifier used by the Vision Document; no separate detailed FR-ID is supplied there. |
