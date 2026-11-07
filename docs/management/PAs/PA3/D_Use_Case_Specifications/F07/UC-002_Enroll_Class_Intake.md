# Use-Case Specification: UC-002 — Enroll in a Class Intake and Check Seat Capacity
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-036 — Atomic class-intake enrollment |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case enrolls an official student in a specific class intake. The system shows current enrollment and capacity, checks capacity in real time to prevent over-enrollment (`DEC-06`), and allocates a seat while updating the pipeline to `Enrolled` in one atomic database transaction (`DEC-05`).

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Staff is signed in with a valid session (F01/UC-002 — Log In).
2. A valid student record has been created through F07/UC-001 — Convert Lead to Student and is accessible within the actor's writable scope. The linked Lead is in Consulting or Trial, as required by F04/UC-001.
3. The selected class intake is open (`is_active = true`) and has an available seat (`occupancy < capacity`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The Counselor completes student and guardian details and proceeds to class selection and enrollment.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **System:** Displays the **Class Intake Capacity** dialog [UI-01] with available intakes for the selected course: class ID, start date, schedule, instructor, current enrollment, and capacity indicator (for example, *16/20 seats*). Full classes are disabled [UI-01].
2. **Actor:** Selects an available intake that fits the student’s schedule (for example, `IELTS-INT-K25`) and selects **Confirm Enrollment** [UI-01].
3. **System:** Starts an atomic database transaction and applies `DEC-05` and `DEC-06`: obtains a row-level lock to prevent seat race conditions; rechecks `occupancy < capacity`; verifies that the student has no existing `ACTIVE` registration in this intake; creates an `ACTIVE` record in `registrations`; increments `occupancy` by one; changes the Lead pipeline stage to `Enrolled` and records the transition; writes the audit log entry; and commits the transaction.
4. **System:** Opens **Student Profile** [UI-02] with a success banner showing the student ID, selected class, and seat allocation. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Class intake has reached capacity
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** Step 3 of the basic flow
1. **System:** Detects that all seats have been taken (`occupancy >= capacity`), including due to concurrent enrollment.
2. **System:** Rolls back the transaction and displays **Enrollment Rejected: Class Is Full** with capacity details (for example, 20/20) [UI-03].
3. **Actor:** Selects **Choose Another Class**; the system reloads available intakes.
- **Resolution:** Return to Step 1 of the basic flow.

### 6.2 Student already has an active registration in this intake (409 Conflict)
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** Step 3 of the basic flow
1. **System:** Detects an existing `ACTIVE` registration for this student in the selected intake.
2. **System:** Rolls back the transaction and displays **Duplicate Class Enrollment Conflict** (`409 Conflict`) with student ID and class details [UI-04].
3. **Actor:** Reviews the student’s class list.
- **Resolution:** The use case ends at the error point.

### 6.3 Lead student or intake no longer eligible
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

At confirmation recheck the session, writable scope, Student-to-Lead link, allowed source stage Consulting or Trial, and active intake/course state. Reject an ineligible or changed record before allocating any seat. A repeated request for an already committed enrollment shows the existing authorized result or conflict and never allocates a second seat.

### 6.4 Enrollment history or audit write fails
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If registration, seat allocation, stage history or audit persistence fails, roll back the entire transaction. Show a retryable error and refresh the actual registration state before resubmitting.

### 6.5 User cancels intake selection
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before confirmation close the intake dialog. Do not allocate a seat or change the Lead stage. Retain the Student created through the separate conversion use case.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The student is officially enrolled in the class intake with status `ACTIVE`.
- Class occupancy increases by exactly one and does not exceed capacity. The Lead stage changes to `Enrolled` as a terminal stage that is not rolled back under `DEC-04`.

### Minimal guarantee / failure outcome
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- If an error occurs, the entire transaction is rolled back. Occupancy does not increase incorrectly, and the Lead stage remains unchanged.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **`DEC-05` and `DEC-06` (Integrity and capacity invariants):** Each enrollment must be performed in a single transaction. Enrollment beyond capacity (`occupancy > capacity`) is prohibited. Financial payment processing is out of scope.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Required prior workflow | Before enrollment | F07/UC-001 — Convert Lead to Student | Enrollment requires an existing student record; this is a precondition, not a formal `include`. |
| Related follow-on workflow | After enrollment | F07/UC-003 — Cancel Class Registration | A Manager may cancel a registration as a separate goal; this is not a formal `extend`. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Class Intake Selection & Capacity dialog | Basic Flow Steps 1–2 | [Open PNG](../Prototypes/F07/UC-002/UI-01_Class-Intake-Selection-And-Capacity.png) | [PNG preview](../Prototypes/F07/UC-002/UI-01_Class-Intake-Selection-And-Capacity.png) |
| **UI-02** | Student Profile & Enrollment Success | Basic Flow Step 4 | [Open PNG](../Prototypes/F07/UC-002/UI-02_Student-Profile-And-Enrollment-Success.png) | [PNG preview](../Prototypes/F07/UC-002/UI-02_Student-Profile-And-Enrollment-Success.png) |
| **UI-03** | Class-Full Enrollment Rejection dialog (`DEC-06`) | Alternative Flow 6.1 | [Open PNG](../Prototypes/F07/UC-002/UI-03_Class-Full-Enrollment-Rejection.png) | [PNG preview](../Prototypes/F07/UC-002/UI-03_Class-Full-Enrollment-Rejection.png) |
| **UI-04** | Duplicate Class Enrollment Conflict dialog (`409 Conflict`) | Alternative Flow 6.2 | [Open PNG](../Prototypes/F07/UC-002/UI-04_Duplicate-Class-Enrollment-Conflict.png) | [PNG preview](../Prototypes/F07/UC-002/UI-04_Duplicate-Class-Enrollment-Conflict.png) |

![UI-01 — Class Intake Selection & Capacity dialog](../Prototypes/F07/UC-002/UI-01_Class-Intake-Selection-And-Capacity.png)

![UI-02 — Student Profile & Enrollment Success](../Prototypes/F07/UC-002/UI-02_Student-Profile-And-Enrollment-Success.png)

![UI-03 — Class-Full Enrollment Rejection dialog (`DEC-06`)](../Prototypes/F07/UC-002/UI-03_Class-Full-Enrollment-Rejection.png)

![UI-04 — Duplicate Class Enrollment Conflict dialog (`409 Conflict`)](../Prototypes/F07/UC-002/UI-04_Duplicate-Class-Enrollment-Conflict.png)

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term / question | Definition / owner / status |
|---|---|
| **Seat Allocation** | The assignment of a reserved seat in a class to a student who has completed enrollment. |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 6.1 Class intake has reached capacity
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-002/UI-ALT-01.svg)

![6.1 Class intake has reached capacity](../Prototypes/F07/UC-002/UI-ALT-01.png)

### 6.2 Student already has an active registration in this intake (409 Conflict)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-002/UI-ALT-02.svg)

![6.2 Student already has an active registration in this intake (409 Conflict)](../Prototypes/F07/UC-002/UI-ALT-02.png)

### 6.3 Lead student or intake no longer eligible
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-002/UI-ALT-03.svg)

![6.3 Lead student or intake no longer eligible](../Prototypes/F07/UC-002/UI-ALT-03.png)

### 6.4 Enrollment history or audit write fails
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-002/UI-ALT-04.svg)

![6.4 Enrollment history or audit write fails](../Prototypes/F07/UC-002/UI-ALT-04.png)

### 6.5 User cancels intake selection
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-002/UI-ALT-05.svg)

![6.5 User cancels intake selection](../Prototypes/F07/UC-002/UI-ALT-05.png)

