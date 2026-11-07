# Use-Case Specification: UC-004 — Update Personal Profile
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.2 / 2026-11-07 |
| Primary actor | Manager, Counselor |
| Related functional requirements | FR-022 — Personal profile updates without role changes |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how an authenticated Manager or Counselor updates their own personal information in Nexus CRM. Users may edit their own profile fields, but they cannot change their role through profile editing. During public registration, a user may select an initial role; after registration, a Counselor who wants to become a Manager must have the role change made by a Manager. Forgot-password functionality is not available.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:** Manager or Counselor — wants to update permitted personal profile information.
- **Supporting actors / external systems:** None identified in the Vision Document.

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The user has an authorized staff account and is signed in to Nexus CRM.
- The user can access their own profile within their permissions.
- The application and persistent storage are available for the update.

Note: The Vision does not specify exact profile navigation. The team has confirmed the editable-field rule described in this use case.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user chooses to edit their personal profile.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Opens their personal profile.
2. **System:** Displays the user's current profile information. All personal profile fields are editable except the role.
3. **Actor:** Selects the edit function and changes one or more personal profile fields. The actor cannot change their own role.
4. **System:** Displays the entered changes in the profile form.
5. **Actor:** Submits the updated profile information.
6. **System:** Rechecks the active session and authorization, validates the submitted fields using section 8, and checks that the submitted profile version still matches the latest stored version.
7. **System:** Atomically saves all permitted profile changes only if the expected version still matches; otherwise follows alternative flow 6.6 without overwriting the newer profile.
8. **System:** Displays the updated profile and confirms that the changes were saved.

Note: The permitted-field rule reflects the team's confirmed decision. Section 8 makes the existing prototype's editable fields and validation behavior explicit for this use case; these details refine the Vision.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The following flows define the final profile-update behavior within the Vision's profile and data-integrity requirements.

### 6.1 Invalid or missing field values
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6.
1. **System:** Detects a missing required value or a value that violates the confirmed validation rules.
2. **System:** Rejects the submission and identifies the field requiring correction without saving the invalid changes.
3. **Actor:** Corrects the value and submits the form again.
- **Resolution:** Rejoin the basic flow at step 5; if the actor stops, end without saving.

### 6.2 Attempt to change a restricted field
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6.
1. **System:** Detects an attempted change to a field the user is not authorized to modify.
2. **System:** Rejects the role change and does not apply it.
3. **System:** Informs the user that a Manager must make a Counselor-to-Manager role change.
4. **Actor:** May remove the role change and submit other profile updates.
- **Resolution:** Rejoin at step 5 if the user removes the role change; otherwise end without applying the rejected role change. Other authorized profile updates may be submitted separately.

### 6.3 User cancels editing
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 3 or step 5, before submission.
1. **Actor:** Cancels the profile edit operation.
2. **System:** Discards unsaved edits and retains the previously stored profile information.
- **Resolution:** End the use case without updating the profile.

### 6.4 Session expired or access revoked
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6.
1. **System:** Determines that the user's session or authorization is no longer valid.
2. **System:** Rejects the update and prevents unauthorized modification.
3. **System:** Requests reauthentication or displays an access-denied outcome, as appropriate to the confirmed session policy.
- **Resolution:** End the use case without saving the attempted update.

### 6.5 Storage or application error
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 7.
1. **System:** Cannot persist the profile update because of an application or storage failure.
2. **System:** Rolls back the entire update, retains non-secret entered values, and displays an appropriate error without confirming success. Passwords are never displayed in errors and must be re-entered if the form is reloaded.
3. **Actor:** May retry after the issue is resolved.
- **Resolution:** End without confirmed success; retry starts again at step 3 or step 5 after the current stored values are checked.

### 6.6 Concurrent profile update
Edited by: Codex under user direction | Review status: Pending review of this correction

- **Branch point:** Basic flow step 6 or the conditional save at step 7.
1. **System:** Detects that another update has changed the stored profile since this form was loaded.
2. **System:** Rejects the stale submission without saving any submitted field or overwriting the latest profile.
3. **System:** Displays: "Your profile has changed since you opened this form. Reload the latest profile and review your changes before saving again."
4. **Actor:** Reloads the latest profile and reviews or reapplies the intended permitted changes.
- **Resolution:** Rejoin the basic flow at step 3 using the latest profile version, or cancel without saving. Retrying the same stale submission must not silently overwrite newer data.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The user's permitted personal profile changes have been saved successfully.
- The updated profile information can be retrieved from persistent storage.
- Profile editing does not change the user's role or grant additional permissions. Role changes are made by a Manager through staff account management.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Unauthorized profile modifications are not applied.
- Invalid or cancelled edits do not overwrite the previously stored profile information.
- The system does not claim success if saving fails.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **NFR-001 — Accessibility:** Applicable profile forms, field labels, errors, and keyboard interactions shall conform to WCAG 2.1 Level AA for core staff workflows.
- **NFR-002 — Performance:** Standard CRM read/write operations have a server-response target of p95 no greater than 2 seconds under the Vision's specified test conditions; inclusion of profile editing in the measured operation set should be confirmed.
- **NFR-003 — Security and access control:** Enforce role, team, and record-level permissions; reject unauthorized field or identity changes and do not expose secrets or session tokens in logs or client-visible errors.
- **NFR-004 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **NFR-005 — Reliability and data integrity:** Persist acknowledged updates reliably; the Vision's explicit 100-operation test set names leads, interactions, tasks, and registrations, not profile updates, so profile-specific acceptance criteria remain to be confirmed.
- **Field validation rules:** The following rules align this use case with the existing Edit Profile and Profile Validation Errors prototypes. Validate on the server as well as in the form; reject invalid submissions atomically and identify the affected field.

| Field | Validation and update behavior |
|---|---|
| Full Name | Required; trim surrounding whitespace and reject an empty or whitespace-only value. Display "Please enter your full name." |
| Email | Required; require a valid email format and reject an email already used by a different account. The unchanged email of the current account is allowed. Show a field-level format or duplicate-email error without saving the submission. |
| Phone Number | Optional. If supplied, accept a phone number containing digits, an optional leading `+`, and spacing separators; reject alphabetic text or a value with no digits. Display "Please check the phone number." Formatting spaces do not make the example `0901 234 567` invalid. |
| New Password | Optional; blank leaves the existing password unchanged. A supplied value changes the password under the same policy as F01/UC-001; no additional length or complexity requirement is introduced here. Never echo passwords in messages or logs. |
| Role | Read-only in personal profile editing. Reject attempts to change it through the submitted request; a Manager changes staff roles separately through F01/UC-005. |

- **Concurrent updates:** Bind the form to the profile version loaded at step 2 and condition the save on that version still being current. A version mismatch follows alternative flow 6.6.
- **Atomic persistence:** Either all permitted submitted changes are saved or none are saved; validation, authorization, conflict, and persistence failures must not partially update the profile.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| N/A — Related independent use case | Preconditions | F01/UC-002 — Login | The user must be authenticated to edit their personal profile. |
| N/A — Related independent use case | After step 8 | F01/UC-003 — Logout | The user may independently log out after updating their profile. |
| Related workflow — Manager changes a Counselor role | Role change | F01/UC-005 — Edit Staff Account | A Manager changes a Counselor's role; users cannot change their own role through profile editing. |

No formal include, extend, or generalization relationship for profile editing is defined in the Vision.

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The PNG previews below show the UI prototypes for the sample signed-in user Tai Nguyen (Counselor). Cancellation returns to the profile overview; session-expiry behavior uses the Login screen documented in F01/UC-002. Alternative flow 6.6 specifies a conflict message on the edit form; a dedicated conflict-screen PNG is not included in this set.

| Screen ID | Screen name | Flow step(s) / branch | PNG preview | PNG file |
|---|---|---|---|---|
| UI-01 | Profile Overview | Basic steps 1–2 and 8; alternative flow 6.3 outcome | [Open PNG](../Prototypes/F01/UC-004/UI-01_Profile-Overview.png) | [PNG preview](../Prototypes/F01/UC-004/UI-01_Profile-Overview.png) |
| UI-02 | Edit Profile Form | Basic steps 3–5 | [Open PNG](../Prototypes/F01/UC-004/UI-02_Edit-Profile-Form.png) | [PNG preview](../Prototypes/F01/UC-004/UI-02_Edit-Profile-Form.png) |
| UI-03 | Profile Validation Errors | Basic step 6; alternative flows 6.1–6.2 | [Open PNG](../Prototypes/F01/UC-004/UI-03_Profile-Validation-Errors.png) | [PNG preview](../Prototypes/F01/UC-004/UI-03_Profile-Validation-Errors.png) |
| UI-04 | Profile Save Failure | Alternative flow 6.5 | [Open PNG](../Prototypes/F01/UC-004/UI-04_Profile-Save-Failure.png) | [PNG preview](../Prototypes/F01/UC-004/UI-04_Profile-Save-Failure.png) |
| F01/UC-003/UI-02 | Session Expired Login | Alternative flow 6.4 | [Open shared PNG](../Prototypes/F01/UC-003/UI-02_Session-Expired-Login.png) | [PNG preview](../Prototypes/F01/UC-003/UI-02_Session-Expired-Login.png) |

### PNG screen previews
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

![UI-01 — Profile Overview](../Prototypes/F01/UC-004/UI-01_Profile-Overview.png)
![UI-02 — Edit Profile Form](../Prototypes/F01/UC-004/UI-02_Edit-Profile-Form.png)
![UI-03 — Profile Validation Errors](../Prototypes/F01/UC-004/UI-03_Profile-Validation-Errors.png)
![UI-04 — Profile Save Failure](../Prototypes/F01/UC-004/UI-04_Profile-Save-Failure.png)

## 11. Key clarification questions and confirmed answers
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Question | Confirmed answer / source |
|---|---|
| Which personal profile fields can users edit? | Full Name, Email, Phone Number, and New Password are editable, with the validation and blank-password behavior specified in section 8. Role is excluded from self-editing. |
| Can a user change their own role? | No. A registrant selects the initial role during public registration. A later Counselor-to-Manager promotion is performed by a Manager through F01/UC-005. |
| How is a newly registered Counselor placed on a team? | Public registration creates the Counselor with no team. A Manager adds the Counselor to a team through F01/UC-005 before team-scoped work is assigned. |
| What happens on a stale concurrent profile edit? | The system rejects the stale save, preserves the latest stored profile, and asks the user to reload and review before resubmitting. It never silently overwrites a newer update. |
| What happens if profile persistence fails? | The update is atomic: either every permitted profile field is saved or none is saved. The form retains entered values and reports that no update was confirmed. |
| Can users recover or change their password through this workflow? | Users can change their own password as an editable account field while signed in. Forgot-password functionality is not available. Confirmed by the team. |

## Linked prototype screen previews
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The existing linked states below are embedded for PDF export.

![UI-02 Session-Expired-Login](../Prototypes/F01/UC-003/UI-02_Session-Expired-Login.png)

