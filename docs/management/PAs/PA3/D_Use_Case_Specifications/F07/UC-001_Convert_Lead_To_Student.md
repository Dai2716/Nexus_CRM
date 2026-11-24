# Use-Case Specification: UC-001 — Convert Lead to Student and Link Guardian Profile
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Review record: Reviewed and approved by Le Duy Tai and Tran Ngoc Truc Ly on 2026-11-07.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-035 — Lead conversion and guardian linkage |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This use case converts a qualified lead into an official student record after counseling and links the student to a Guardian profile. The system reuses normalized contact details from the lead, assigns a unique student ID, and protects information about other students who share a guardian outside the user’s authorized scope (`DEC-03`).

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Staff is signed in with a valid session (F01/UC-002 — Log In).
2. The target Lead is active, has not previously been converted, and is within the user’s access scope (`DEC-02`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The customer agrees to enroll and the Counselor selects **Enroll Student** on Lead Details.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** On Lead Details, selects **Enroll Student** [UI-01].
2. **System:** Checks authorization and lead status, then displays the **Convert Lead to Student & Guardian Profile** dialog [UI-01]. It pre-fills available counseling information (student name, date of birth, normalized E.164 `+84` phone number, and personal email).
3. **Actor:** Reviews the student details and enters the guardian’s full name, relationship (Father/Mother/Legal Guardian), and phone number [UI-01].
4. **Actor:** Selects **Continue: Choose a Class** [UI-01] to submit the conversion details and continue to the enrollment workflow.
5. **System:** Validates the data: student and guardian names are required; phone numbers must use the normalized Vietnam `+84` format; and guardian linkage must satisfy `DEC-03`.
6. **System:** Atomically saves the student in `students` with an ID in the format `STU-YYYY-XXXX`, saves or reuses the guardian in `guardians`, links them through `student_guardians`, updates the Lead, and writes the audit log. The conversion use case ends successfully. The user may then continue in the separate F07/UC-002 class-intake enrollment workflow.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Invalid student or guardian phone number
- **Branch point:** Step 5 of the basic flow
1. **System:** Detects a phone number that cannot be normalized to Vietnam E.164 `+84`.
2. **System:** Displays: *“Invalid phone number. Enter a valid Vietnam phone number (for example, 0912345678).”*
3. **Actor:** Corrects the phone number.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.2 Shared guardian profile warning
- **Branch point:** Step 5 of the basic flow
1. **System:** Detects that the guardian phone number matches an existing guardian profile.
2. **System:** Displays: *“This guardian is already in the system. The profile will be linked automatically without creating a duplicate.”*
3. **Actor:** Confirms the guardian link.
- **Resolution:** Continue with Step 6 under `DEC-03` without exposing information about other students outside the user’s data scope.

### 6.3 Missing required student or guardian information
- **Branch point:** Step 5 of the basic flow
1. **System:** Detects that required fields (such as Student Full Name, Guardian Name, Relationship, or Contact Phone) are empty.
2. **System:** Highlights the missing input fields and displays: *“Please fill in all mandatory student and guardian fields.”*
3. **Actor:** Fills in the required information and re-submits the form.
- **Resolution:** Return to Step 5 of the basic flow.

### 6.4 Lead already converted or changed concurrently
- **Branch point:** Step 5 or Step 6 of the basic flow
1. **System:** Detects that the lead has already been converted to a student in a concurrent session, or that the lead stage is no longer eligible.
2. **System:** Blocks duplicate conversion and displays: *“This lead has already been converted to an active student record. Reloading current profile.”*
3. **Actor:** Acknowledges the notice; the system refreshes and displays the existing Student profile.
- **Resolution:** The use case ends.

### 6.5 Session expired or Lead outside writable scope
- **Branch point:** Step 1 or Step 5 of the basic flow
1. **System:** Detects that the user session is expired or the lead is no longer within the user's authorized scope (`DEC-02`).
2. **System:** Rejects the operation and displays: *“Your session has expired or you do not have permission to convert this lead.”*
3. **Actor:** Acknowledges the error and re-authenticates or returns to the Lead List.
- **Resolution:** The use case ends.

### 6.6 Student guardian link or audit save fails
- **Branch point:** Step 6 of the basic flow
1. **System:** Fails to commit the atomic creation/linking of Student, Guardian, Lead update, and audit log.
2. **System:** Rolls back all database operations, keeps the conversion modal open with the entered values, and displays: *“An error occurred while converting the lead. Please retry.”*
3. **Actor:** Selects **Convert to Student** again to retry.
- **Resolution:** Return to Step 6 of the basic flow.

### 6.7 User cancels conversion
- **Branch point:** Step 4 of the basic flow
1. **Actor:** Selects **Cancel** or closes the conversion modal before confirming.
2. **System:** Discards all unsubmitted student and guardian entries and closes the modal without persisting any data or changing the lead status.
- **Resolution:** The use case ends.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- A new student record is created and inherits the relevant counseling information from the Lead.
- A guardian profile is created or correctly linked. The student is ready for class enrollment through F07/UC-002.

### Minimal guarantee / failure outcome
- The original Lead data remains unchanged. If the operation is canceled, no partial student record is saved.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **`DEC-03` (Contact invariants):** Contact name and phone number are required. Phone numbers are normalized to E.164 (`+84`). Student records must not be automatically merged based on a shared guardian, to avoid corrupting personal data.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validates active user authentication and session validity prior to executing use case actions. |
| Related workflow | After conversion | F07/UC-002 — Enroll in a Class Intake and Check Seat Capacity | The user may start class enrollment as a separate actor goal after conversion succeeds. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Convert Lead to Student & Guardian Profile dialog | Basic Flow Steps 1–4 | [Open PNG](../Prototypes/F07/UC-001/UI-01_Convert-Lead-To-Student-And-Guardian-Profile.png) | [PNG preview](../Prototypes/F07/UC-001/UI-01_Convert-Lead-To-Student-And-Guardian-Profile.png) |

![UI-01 — Convert Lead to Student & Guardian Profile dialog](../Prototypes/F07/UC-001/UI-01_Convert-Lead-To-Student-And-Guardian-Profile.png)

## 11. Glossary and Terminology
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term | Definition |
|---|---|
| **Guardian Profile** | A record containing information about a parent or legal guardian responsible for the student’s care and contact. |

## 12. Alternative and exception prototype UI states
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The screens below illustrate the system interface corresponding to the alternative and exception flows documented in Section 6. High-resolution PNG previews and editable vector SVG sources are provided for each state.

### 6.1 Invalid student or guardian phone number

[PNG Prototype](../Prototypes/F07/UC-001/UI-ALT-01.png)

![6.1 Invalid student or guardian phone number](../Prototypes/F07/UC-001/UI-ALT-01.png)

### 6.2 Shared guardian profile warning

[PNG Prototype](../Prototypes/F07/UC-001/UI-ALT-02.png)

![6.2 Shared guardian profile warning](../Prototypes/F07/UC-001/UI-ALT-02.png)

### 6.3 Missing required student or guardian information

[PNG Prototype](../Prototypes/F07/UC-001/UI-ALT-03.png)

![6.3 Missing required student or guardian information](../Prototypes/F07/UC-001/UI-ALT-03.png)

### 6.4 Lead already converted or changed concurrently

[PNG Prototype](../Prototypes/F07/UC-001/UI-ALT-04.png)

![6.4 Lead already converted or changed concurrently](../Prototypes/F07/UC-001/UI-ALT-04.png)

### 6.5 Session expired or Lead outside writable scope

[PNG Prototype](../Prototypes/F07/UC-001/UI-ALT-05.png)

![6.5 Session expired or Lead outside writable scope](../Prototypes/F07/UC-001/UI-ALT-05.png)

### 6.6 Student guardian link or audit save fails

[PNG Prototype](../Prototypes/F07/UC-001/UI-ALT-06.png)

![6.6 Student guardian link or audit save fails](../Prototypes/F07/UC-001/UI-ALT-06.png)

### 6.7 User cancels conversion

[PNG Prototype](../Prototypes/F07/UC-001/UI-ALT-07.png)

![6.7 User cancels conversion](../Prototypes/F07/UC-001/UI-ALT-07.png)

