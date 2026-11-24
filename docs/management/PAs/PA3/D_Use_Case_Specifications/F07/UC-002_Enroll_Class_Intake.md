# Use-Case Specification: UC-002 — Enroll in a Class Intake and Check Seat Capacity
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Review record: Reviewed and approved by Le Duy Tai and Tran Ngoc Truc Ly on 2026-11-07.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-036 — Atomic class-intake enrollment |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This use case enrolls an official student in a specific class intake. The system shows current enrollment and capacity, checks capacity in real time to prevent over-enrollment (`DEC-06`), and allocates a seat while updating the pipeline to `Enrolled` in one atomic database transaction (`DEC-05`).

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. Staff is signed in with a valid session (F01/UC-002 — Log In).
2. A valid student record has been created through F07/UC-001 — Convert Lead to Student and is accessible within the actor's writable scope. The linked Lead is in Consulting or Trial, as required by F04/UC-001.
3. The selected class intake is open (`is_active = true`) and has an available seat (`occupancy < capacity`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

After a student record has been created through F07/UC-001, the Counselor opens that student's enrollment workflow and proceeds to class-intake selection. This use case starts at class selection; student and guardian details are handled by UC-001.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **System:** Displays the **Class Intake Capacity** dialog [UI-01] with available intakes for the selected course: class ID, start date, schedule, instructor, current enrollment, and capacity indicator (for example, *16/20 seats*). Full classes are disabled [UI-01].
2. **Actor:** Selects an available intake that fits the student’s schedule (for example, `IELTS-INT-K25`) and selects **Confirm Enrollment** [UI-01].
3. **System:** Starts an atomic database transaction and applies `DEC-05` and `DEC-06`: obtains a row-level lock to prevent seat race conditions; rechecks `occupancy < capacity`; verifies that the student has no existing `ACTIVE` registration in this intake; creates an `ACTIVE` record in `registrations`; increments `occupancy` by one; changes the Lead pipeline stage to `Enrolled` and records the transition; writes the audit log entry; and commits the transaction.
4. **System:** Opens **Student Profile** [UI-02] with a success banner showing the student ID, selected class, and seat allocation. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Class intake has reached capacity
- **Branch point:** Step 3 of the basic flow
1. **System:** Detects that all seats have been taken (`occupancy >= capacity`), including due to concurrent enrollment.
2. **System:** Rolls back the transaction and displays **Enrollment Rejected: Class Is Full** with capacity details (for example, 20/20) [UI-03].
3. **Actor:** Selects **Choose Another Class**; the system reloads available intakes.
- **Resolution:** Return to Step 1 of the basic flow.

### 6.2 Student already has an active registration in this intake (409 Conflict)
- **Branch point:** Step 3 of the basic flow
1. **System:** Detects an existing `ACTIVE` registration for this student in the selected intake.
2. **System:** Rolls back the transaction and displays **Duplicate Class Enrollment Conflict** (`409 Conflict`) with student ID and class details [UI-04].
3. **Actor:** Reviews the student’s class list.
- **Resolution:** The use case ends at the error point.

### 6.3 Lead student or intake no longer eligible
- **Branch point:** Step 3 of the basic flow
1. **System:** Verifies the session, writable scope, student record, and intake status, and detects that the lead is not in an eligible stage (Consulting or Trial) or the class intake is no longer active.
2. **System:** Rejects the enrollment request and displays: *“The student or class intake is not currently eligible for enrollment.”*
3. **Actor:** Acknowledges the notification and verifies the student and course details.
- **Resolution:** The use case ends.

### 6.4 Enrollment history or audit write fails
- **Branch point:** Step 4 of the basic flow
1. **System:** Fails to commit the transaction (registration creation, capacity decrement, stage transition to Enrolled, or audit logging).
2. **System:** Rolls back all transactional writes so that no seat is allocated and the lead stage remains unchanged, then displays: *“Enrollment transaction failed. No changes were saved. Please retry.”*
3. **Actor:** Selects **Confirm Enrollment** again to retry.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.5 User cancels intake selection
- **Branch point:** Step 2 of the basic flow
1. **Actor:** Closes the intake selection dialog or selects **Cancel** before confirming.
2. **System:** Closes the dialog without creating a registration, allocating a seat, or modifying the lead stage.
- **Resolution:** The use case ends.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- The student is officially enrolled in the class intake with status `ACTIVE`.
- Class occupancy increases by exactly one and does not exceed capacity. The Lead stage changes to `Enrolled` as a terminal stage that is not rolled back under `DEC-04`.

### Minimal guarantee / failure outcome
- If an error occurs, the entire transaction is rolled back. Occupancy does not increase incorrectly, and the Lead stage remains unchanged.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **`DEC-05` and `DEC-06` (Integrity and capacity invariants):** Each enrollment must be performed in a single transaction. Enrollment beyond capacity (`occupancy > capacity`) is prohibited. Financial payment processing is out of scope.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Required prior workflow | Before enrollment | F07/UC-001 — Convert Lead to Student | Enrollment requires an existing student record. |
| Related follow-on workflow | After enrollment | F07/UC-003 — Cancel Class Registration | A Manager may cancel a registration as a separate goal. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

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

## 11. Glossary and Terminology
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term | Definition |
|---|---|
| **Seat Allocation** | The assignment of a reserved seat in a class to a student who has completed enrollment. |

## 12. Alternative and exception prototype UI states
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The screens below illustrate the system interface corresponding to the alternative and exception flows documented in Section 6. High-resolution PNG previews and editable vector SVG sources are provided for each state.

### 6.1 Class intake has reached capacity

[PNG Prototype](../Prototypes/F07/UC-002/UI-ALT-01.png)

![6.1 Class intake has reached capacity](../Prototypes/F07/UC-002/UI-ALT-01.png)

### 6.2 Student already has an active registration in this intake (409 Conflict)

[PNG Prototype](../Prototypes/F07/UC-002/UI-ALT-02.png)

![6.2 Student already has an active registration in this intake (409 Conflict)](../Prototypes/F07/UC-002/UI-ALT-02.png)

### 6.3 Lead student or intake no longer eligible

[PNG Prototype](../Prototypes/F07/UC-002/UI-ALT-03.png)

![6.3 Lead student or intake no longer eligible](../Prototypes/F07/UC-002/UI-ALT-03.png)

### 6.4 Enrollment history or audit write fails

[PNG Prototype](../Prototypes/F07/UC-002/UI-ALT-04.png)

![6.4 Enrollment history or audit write fails](../Prototypes/F07/UC-002/UI-ALT-04.png)

### 6.5 User cancels intake selection

[PNG Prototype](../Prototypes/F07/UC-002/UI-ALT-05.png)

![6.5 User cancels intake selection](../Prototypes/F07/UC-002/UI-ALT-05.png)

