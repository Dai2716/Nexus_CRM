# Use-Case Specification: UC-004 — Update Personal Profile
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 (draft) |
| Primary actor | Manager, Counselor |
| Related functional requirements | F01 — Authentication & Account Management; detailed FR-ID pending PA3 Vision |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

This use case describes how an authenticated Manager or Counselor updates their own personal information in Nexus CRM. Users may edit their own profile fields, but they cannot change their role through profile editing. During public registration, a user may select an initial role; after registration, a Counselor who wants to become a Manager must have the role change made by a Manager. Forgot-password functionality is not available.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Primary actor:** Manager or Counselor — wants to update permitted personal profile information.
- **Supporting actors / external systems:** None identified in the Vision Document.

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- The user has an authorized staff account and is signed in to Nexus CRM.
- The user can access their own profile within their permissions.
- The application and persistent storage are available for the update.

Note: The Vision does not specify exact profile navigation. The team has confirmed the editable-field rule described in this use case.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The user chooses to edit their personal profile.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

1. **Actor:** Opens their personal profile.
2. **System:** Displays the user's current profile information. All personal profile fields are editable except the role.
3. **Actor:** Selects the edit function and changes one or more personal profile fields. The actor cannot change their own role.
4. **System:** Displays the entered changes in the profile form.
5. **Actor:** Submits the updated profile information.
6. **System:** Checks the user's authorization and validates the submitted changes against the applicable rules.
7. **System:** Saves the permitted changes to the user's profile.
8. **System:** Displays the updated profile and confirms that the changes were saved.

Note: The permitted-field rule reflects the team's confirmed decision. The Vision does not define exact profile fields, validation messages, or confirmation behavior.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The following detailed flows are proposed for requirements review; they are not individually specified in the Vision.

### 6.1 Invalid or missing field values
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 6.
1. **System:** Detects a missing required value or a value that violates the confirmed validation rules.
2. **System:** Rejects the submission and identifies the field requiring correction without saving the invalid changes.
3. **Actor:** Corrects the value and submits the form again.
- **Resolution:** Rejoin the basic flow at step 5; if the actor stops, end without saving.

### 6.2 Attempt to change a restricted field
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 6.
1. **System:** Detects an attempted change to a field the user is not authorized to modify.
2. **System:** Rejects the role change and does not apply it.
3. **System:** Informs the user that a Manager must make a Counselor-to-Manager role change.
4. **Actor:** May remove the role change and submit other profile updates.
- **Resolution:** Rejoin at step 5 if the user removes the role change; otherwise end without applying the rejected role change. Other authorized profile updates may be submitted separately.

### 6.3 User cancels editing
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 3 or step 5, before submission.
1. **Actor:** Cancels the profile edit operation.
2. **System:** Discards unsaved edits and retains the previously stored profile information.
- **Resolution:** End the use case without updating the profile.

### 6.4 Session expired or access revoked
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 6.
1. **System:** Determines that the user's session or authorization is no longer valid.
2. **System:** Rejects the update and prevents unauthorized modification.
3. **System:** Requests reauthentication or displays an access-denied outcome, as appropriate to the confirmed session policy.
- **Resolution:** End the use case without saving the attempted update.

### 6.5 Storage or application error
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Basic flow step 7.
1. **System:** Cannot persist the profile update because of an application or storage failure.
2. **System:** Does not confirm successful saving and displays an appropriate error message.
3. **Actor:** May retry after the issue is resolved.
- **Resolution:** End without confirmed success; retry starts again at step 3 or step 5 after the current stored values are checked.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- The user's permitted personal profile changes have been saved successfully.
- The updated profile information can be retrieved from persistent storage.
- Profile editing does not change the user's role or grant additional permissions. Role changes are made by a Manager through staff account management.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- Unauthorized profile modifications are not applied.
- Invalid or cancelled edits do not overwrite the previously stored profile information.
- The system does not claim success if saving fails.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **NFR01 — Accessibility:** Applicable profile forms, field labels, errors, and keyboard interactions shall conform to WCAG 2.1 Level AA for core staff workflows.
- **NFR02 — Performance:** Standard CRM read/write operations have a server-response target of p95 no greater than 2 seconds under the Vision's specified test conditions; inclusion of profile editing in the measured operation set should be confirmed.
- **NFR03 — Security and access control:** Enforce role, team, and record-level permissions; reject unauthorized field or identity changes and do not expose secrets or session tokens in logs or client-visible errors.
- **NFR04 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **NFR05 — Reliability and data integrity:** Persist acknowledged updates reliably; the Vision's explicit 100-operation test set names leads, interactions, tasks, and registrations, not profile updates, so profile-specific acceptance criteria remain to be confirmed.
- **Field validation rules:** Not specified in Vision; confirm before implementation and test-case design.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| N/A — Related independent use case | Preconditions | F01/UC-002 — Login | The user must be authenticated to edit their personal profile. |
| N/A — Related independent use case | After step 8 | F01/UC-003 — Logout | The user may independently log out after updating their profile. |
| Related workflow — Manager changes a Counselor role | Role change | F01/UC-005 — Edit Staff Account | A Manager changes a Counselor's role; users cannot change their own role through profile editing. |

No formal include, extend, or generalization relationship for profile editing is defined in the Vision.

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The SVG files below are the reviewable UI prototypes and local editable source assets. Cancellation returns to the profile overview; session-expiry behavior uses the Login screen documented in F01/UC-002.

| Screen ID | Screen name | Flow step(s) / branch | SVG preview | Editable prototype source |
|---|---|---|---|---|
| UI-01 | Profile Overview | Basic steps 1–2 and 8; alternative flow 6.3 outcome | [Open SVG](../Assets/Prototypes/F01/UC-004/UI-01_Profile-Overview.svg) | [SVG source](../Assets/Prototypes/F01/UC-004/UI-01_Profile-Overview.svg) |
| UI-02 | Edit Profile Form | Basic steps 3–5 | [Open SVG](../Assets/Prototypes/F01/UC-004/UI-02_Edit-Profile-Form.svg) | [SVG source](../Assets/Prototypes/F01/UC-004/UI-02_Edit-Profile-Form.svg) |
| UI-03 | Profile Validation Errors | Basic step 6; alternative flows 6.1–6.2 | [Open SVG](../Assets/Prototypes/F01/UC-004/UI-03_Profile-Validation-Errors.svg) | [SVG source](../Assets/Prototypes/F01/UC-004/UI-03_Profile-Validation-Errors.svg) |
| UI-04 | Profile Save Failure | Alternative flow 6.5 | [Open SVG](../Assets/Prototypes/F01/UC-004/UI-04_Profile-Save-Failure.svg) | [SVG source](../Assets/Prototypes/F01/UC-004/UI-04_Profile-Save-Failure.svg) |
| F01/UC-003/UI-02 | Session Expired Login | Alternative flow 6.4 | [Open shared SVG](../Assets/Prototypes/F01/UC-003/UI-02_Session-Expired-Login.svg) | [SVG source](../Assets/Prototypes/F01/UC-003/UI-02_Session-Expired-Login.svg) |

### SVG screen previews

![UI-01 — Profile Overview](../Assets/Prototypes/F01/UC-004/UI-01_Profile-Overview.svg)
![UI-02 — Edit Profile Form](../Assets/Prototypes/F01/UC-004/UI-02_Edit-Profile-Form.svg)
![UI-03 — Profile Validation Errors](../Assets/Prototypes/F01/UC-004/UI-03_Profile-Validation-Errors.svg)
![UI-04 — Profile Save Failure](../Assets/Prototypes/F01/UC-004/UI-04_Profile-Save-Failure.svg)

## 11. Key clarification questions and confirmed answers
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Question | Confirmed answer / source |
|---|---|
| Which personal profile fields can users edit? | Users can edit their own personal profile fields. Role is excluded from self-editing. Confirmed by the team. |
| Can a user change their own role? | A user may select an initial role during public registration. After registration, a Counselor cannot promote themselves to Manager; a Manager must make that role change. Confirmed by the team. |
| Can users recover or change their password through this workflow? | Users can change their own password as an editable account field while signed in. Forgot-password functionality is not available. Confirmed by the team. |
