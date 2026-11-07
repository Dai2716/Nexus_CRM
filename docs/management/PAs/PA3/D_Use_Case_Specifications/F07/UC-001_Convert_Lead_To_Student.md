# Use-Case Specification: UC-001 — Convert Lead to Student and Link Guardian Profile
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-035 — Lead conversion and guardian linkage |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case converts a qualified lead into an official student record after counseling and links the student to a Guardian profile. The system reuses normalized contact details from the lead, assigns a unique student ID, and protects information about other students who share a guardian outside the user’s authorized scope (`DEC-03`).

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Staff is signed in with a valid session (F01/UC-002 — Log In).
2. The target Lead is active, has not previously been converted, and is within the user’s access scope (`DEC-02`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The customer agrees to enroll and the Counselor selects **Enroll Student** on Lead Details.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** On Lead Details, selects **Enroll Student** [UI-01].
2. **System:** Checks authorization and lead status, then displays the **Convert Lead to Student & Guardian Profile** dialog [UI-01]. It pre-fills available counseling information (student name, date of birth, normalized E.164 `+84` phone number, and personal email).
3. **Actor:** Reviews the student details and enters the guardian’s full name, relationship (Father/Mother/Legal Guardian), and phone number [UI-01].
4. **Actor:** Selects **Continue: Choose a Class** [UI-01].
5. **System:** Validates the data: student and guardian names are required; phone numbers must use the normalized Vietnam `+84` format; and guardian linkage must satisfy `DEC-03`.
6. **System:** Saves the student in `students` with an ID in the format `STU-YYYY-XXXX`, saves the guardian in `guardians`, and links them through `student_guardians`. The system proceeds to class intake selection. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Invalid student or guardian phone number
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** Step 5 of the basic flow
1. **System:** Detects a phone number that cannot be normalized to Vietnam E.164 `+84`.
2. **System:** Displays: *“Invalid phone number. Enter a valid Vietnam phone number (for example, 0912345678).”*
3. **Actor:** Corrects the phone number.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.2 Shared guardian profile warning
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** Step 5 of the basic flow
1. **System:** Detects that the guardian phone number matches an existing guardian profile.
2. **System:** Displays: *“This guardian is already in the system. The profile will be linked automatically without creating a duplicate.”*
3. **Actor:** Confirms the guardian link.
- **Resolution:** Continue with Step 6 under `DEC-03` without exposing information about other students outside the user’s data scope.

### 6.3 Missing required student or guardian information
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

At validation, highlight missing student name, guardian name, relationship or required contact values. Keep the form open and save no partial Student or Guardian record.

### 6.4 Lead already converted or changed concurrently
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Immediately before commit recheck that the active Lead remains eligible and has no linked Student. Reject a stale or repeated conversion and reload the existing authorized Student link without creating duplicates.

### 6.5 Session expired or Lead outside writable scope
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Recheck the active session and writable Lead scope before persisting. Deny former-owner read-only access and other unauthorized requests without exposing protected Student or Guardian data.

### 6.6 Student guardian link or audit save fails
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Create or link the Student, Guardian and relationship plus audit attribution in one transaction. Roll back every write on failure; retain entered values for correction or retry.

### 6.7 User cancels conversion
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Cancel before confirmation without saving Student or Guardian data. After a committed conversion, canceling the separate intake selection leaves the valid Student record available for later enrollment.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- A new student record is created and inherits the relevant counseling information from the Lead.
- A guardian profile is created or correctly linked and is ready for class enrollment.

### Minimal guarantee / failure outcome
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The original Lead data remains unchanged. If the operation is canceled, no partial student record is saved.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **`DEC-03` (Contact invariants):** Contact name and phone number are required. Phone numbers are normalized to E.164 (`+84`). Student records must not be automatically merged based on a shared guardian, to avoid corrupting personal data.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validate the active session; this is not a formal `include`. |
| Related workflow | After conversion | F07/UC-002 — Enroll in Class Intake | The user may continue to enrollment as a separate actor goal; no formal `extend` relationship is defined. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Convert Lead to Student & Guardian Profile dialog | Basic Flow Steps 1–4 | [Open PNG](../Prototypes/F07/UC-001/UI-01_Convert-Lead-To-Student-And-Guardian-Profile.png) | [PNG preview](../Prototypes/F07/UC-001/UI-01_Convert-Lead-To-Student-And-Guardian-Profile.png) |

![UI-01 — Convert Lead to Student & Guardian Profile dialog](../Prototypes/F07/UC-001/UI-01_Convert-Lead-To-Student-And-Guardian-Profile.png)

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term / question | Definition / owner / status |
|---|---|
| **Guardian Profile** | A record containing information about a parent or legal guardian responsible for the student’s care and contact. |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 6.1 Invalid student or guardian phone number
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-001/UI-ALT-01.svg)

![6.1 Invalid student or guardian phone number](../Prototypes/F07/UC-001/UI-ALT-01.png)

### 6.2 Shared guardian profile warning
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-001/UI-ALT-02.svg)

![6.2 Shared guardian profile warning](../Prototypes/F07/UC-001/UI-ALT-02.png)

### 6.3 Missing required student or guardian information
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-001/UI-ALT-03.svg)

![6.3 Missing required student or guardian information](../Prototypes/F07/UC-001/UI-ALT-03.png)

### 6.4 Lead already converted or changed concurrently
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-001/UI-ALT-04.svg)

![6.4 Lead already converted or changed concurrently](../Prototypes/F07/UC-001/UI-ALT-04.png)

### 6.5 Session expired or Lead outside writable scope
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-001/UI-ALT-05.svg)

![6.5 Session expired or Lead outside writable scope](../Prototypes/F07/UC-001/UI-ALT-05.png)

### 6.6 Student guardian link or audit save fails
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-001/UI-ALT-06.svg)

![6.6 Student guardian link or audit save fails](../Prototypes/F07/UC-001/UI-ALT-06.png)

### 6.7 User cancels conversion
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-001/UI-ALT-07.svg)

![6.7 User cancels conversion](../Prototypes/F07/UC-001/UI-ALT-07.png)

