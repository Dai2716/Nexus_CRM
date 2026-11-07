# Use-Case Specification: UC-001 — Register
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.2 / 2026-11-06 |
| Primary actor | Guest (Unauthenticated User) |
| Related functional requirements | FR-018 — Public self-registration and initial role selection |
| Scope status | Public registration and initial role selection are agreed PA3 scope changes; recorded in PA3 Vision FR-018. |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how any person may publicly create a Nexus CRM account using an email address and password and select an initial role: Manager or Counselor. The system validates required information, prevents reuse of an existing email address, creates the account as active immediately, and automatically redirects the user to Login.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:** Guest — an unauthenticated person who wants to create a Nexus CRM account.
- **Supporting actors / external systems:** None identified.

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The user is not signed in to Nexus CRM.
- The registration function is available.
- The user can provide an email address and password and select an initial role. Public registration is available to everyone; no organization or email-domain restriction applies.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user selects **Register** from the Login page.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Opens the Nexus CRM Login page.
2. **System:** Displays a Register option.
3. **Actor:** Selects **Register**.
4. **System:** Displays a registration form with required fields for Email, Password, and initial Role (Manager or Counselor).
5. **Actor:** Enters an email address and password, selects an initial role, and submits the form.
6. **System:** Checks that the required fields are present and that the email address has an acceptable format.
7. **System:** Checks whether the email address is already associated with an account.
8. **System:** Creates an active account using the submitted email address, password, and selected initial role; no email verification or Manager approval is required.
9. **System:** Confirms successful registration and automatically redirects the user to Login.
10. **Actor:** Signs in using the newly created account.

**Confirmed rules:** Registration is open to everyone; the registrant chooses the initial Manager or Counselor role; Email and Password are required; the account is active immediately; a duplicate email is rejected with a message that the email already exists; successful registration redirects to Login. Manager-created account creation is out of scope.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Required information is missing
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6.
1. **System:** Detects that Email, Password, or initial Role has not been provided.
2. **System:** Identifies the missing required input.
3. **Actor:** Provides the missing information and resubmits.
- **Resolution:** Rejoin the basic flow at step 6.

### 6.2 Email format is invalid
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6.
1. **System:** Detects that the submitted email address has an unacceptable format.
2. **System:** Displays an email validation message.
3. **Actor:** Corrects the email address and resubmits.
- **Resolution:** Rejoin the basic flow at step 6.

### 6.3 Email already exists
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 7.
1. **System:** Finds an existing account associated with the submitted email address.
2. **System:** Rejects the registration and displays a message that the email already exists.
3. **Actor:** May provide another email address.
- **Resolution:** Rejoin the basic flow at step 5 if the user retries; otherwise, end without creating an account.

### 6.4 Registration processing fails
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 8.
1. **System:** Encounters an error while creating the account.
2. **System:** Rolls back the operation so no partial account remains and does not establish or retain a signed-in session for the failed registration.
3. **System:** Displays an error without exposing the password or other sensitive information.
- **Resolution:** End without a confirmed account. The user may retry registration.

### 6.5 User cancels registration
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 5, before submission.
1. **Actor:** Leaves the registration form without submitting it.
2. **System:** Does not create an account.
- **Resolution:** End the use case; the user may return to Login.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- One active account exists for the submitted email address and has the initial role selected by the registrant.
- The system confirms registration and redirects to Login.
- The registration event is recorded in accordance with the applicable audit requirement (NFR-007).

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Missing or invalid input and duplicate email submissions do not create an account.
- A failed registration leaves no partially created account and no signed-in session.
- Passwords and other secrets are not exposed in client-visible errors or application logs.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **NFR-001 — Accessibility:** The registration workflow must meet the Vision's accessibility requirements, including accessible labels, keyboard navigation, and understandable validation messages.
- **NFR-003 — Security and access control:** The selected initial role is the role assigned at registration. Registration must not assign a role different from the registrant's selection, and passwords or secrets must not appear in logs or client-visible errors.
- **NFR-004 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **NFR-007 — Auditability:** Record the account-creation event with the actor, action, affected account identifier, and an offset-aware Asia/Ho_Chi_Minh timestamp; restrict audit access as specified by the Vision.
- No password length or complexity requirement is specified for this PA3 registration flow. Passwords remain secret information and are not exposed in logs or client-visible errors.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| N/A — Related independent use case | After successful registration | F01/UC-002 — Login | The user may sign in after registration if the account is active under the account activation rules. |
| Related account management | After account creation | F01/UC-005 — Edit Staff Account | A self-registered Counselor has no team until an authorized Manager assigns one through UC-005; the Manager may later change role/access or account status within scope. |

No formal `include`, `extend`, or generalization relationship is defined.

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The PNG previews below show the UI prototypes. They are linked to the flow steps they illustrate. The field-level validation, cancellation, and processing-error branches use these screens as the relevant states; the duplicate-email and processing-failure states have dedicated prototypes.

| Screen ID | Screen name | Flow step(s) / branch | PNG preview | PNG file |
|---|---|---|---|---|
| UI-01 | Login Page with Register Option | Basic steps 1–3 | [Open PNG](../Prototypes/F01/UC-001/UI-01_Login-Page-With-Register-Option.png) | [PNG preview](../Prototypes/F01/UC-001/UI-01_Login-Page-With-Register-Option.png) |
| UI-02 | Registration Form | Basic steps 4–6; alternatives 6.1–6.2 and 6.5 | [Open PNG](../Prototypes/F01/UC-001/UI-02_Registration-Form.png) | [PNG preview](../Prototypes/F01/UC-001/UI-02_Registration-Form.png) |
| UI-03 | Duplicate Email Error | Alternative flow 6.3 | [Open PNG](../Prototypes/F01/UC-001/UI-03_Duplicate-Email-Error.png) | [PNG preview](../Prototypes/F01/UC-001/UI-03_Duplicate-Email-Error.png) |
| UI-04 | Registration Success | Basic steps 8–10 | [Open PNG](../Prototypes/F01/UC-001/UI-04_Registration-Success.png) | [PNG preview](../Prototypes/F01/UC-001/UI-04_Registration-Success.png) |
| UI-05 | Registration Failure | Alternative flow 6.4 | [Open PNG](../Prototypes/F01/UC-001/UI-05_Registration-Failure.png) | [PNG preview](../Prototypes/F01/UC-001/UI-05_Registration-Failure.png) |
| UI-06 | Registration Field Validation | Alternative flows 6.1–6.2 | [Open PNG](../Prototypes/F01/UC-001/UI-06_Registration-Field-Validation.png) | [PNG preview](../Prototypes/F01/UC-001/UI-06_Registration-Field-Validation.png) |
### PNG screen previews
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

![UI-01 — Login Page with Register Option](../Prototypes/F01/UC-001/UI-01_Login-Page-With-Register-Option.png)
![UI-02 — Registration Form](../Prototypes/F01/UC-001/UI-02_Registration-Form.png)
![UI-03 — Duplicate Email Error](../Prototypes/F01/UC-001/UI-03_Duplicate-Email-Error.png)
![UI-04 — Registration Success](../Prototypes/F01/UC-001/UI-04_Registration-Success.png)
![UI-05 — Registration Failure](../Prototypes/F01/UC-001/UI-05_Registration-Failure.png)

![UI-06 — Registration Field Validation](../Prototypes/F01/UC-001/UI-06_Registration-Field-Validation.png)

## 11. Open questions / glossary (optional)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term / question | Definition / owner / status |
|---|---|
| Password policy | No additional password length or complexity policy is specified for registration in this PA3 scope. Passwords must still be handled as secrets and must not appear in logs or client-visible errors. |
| Account activation and email verification | Confirmed: every successfully registered account is active immediately; there is no email verification or Manager approval. |
| Additional registration fields | Email, Password, and initial Role are required. No additional registration fields are included in this use case. |
| Post-registration navigation | Confirmed: the system automatically redirects the user to Login after successful registration. |
| Team assignment | A newly registered Counselor has no team; an authorized Manager assigns membership through F01/UC-005. |
| Registration restrictions | Confirmed: registration is open to everyone without an organization or email-domain restriction. |
| Functional requirement ID | FR-018 in the PA3 Vision Document. |
