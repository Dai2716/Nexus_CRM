# Use-Case Specification: UC-002 — Enroll in a Class Intake and Check Seat Capacity
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

**PA3 baseline** — Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | PA4 revision / 2026-11-28 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-036 — Atomic class-intake enrollment |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

This use case enrolls an official student in a specific class intake. The system shows current enrollment and capacity, checks capacity in real time to prevent over-enrollment (`DEC-06`), and allocates a seat while updating the pipeline to `Enrolled` in one atomic database transaction (`DEC-05`).

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. Staff is signed in with a valid session (F01/UC-002 — Log In).
2. A valid student record has been created through F07/UC-001 — Convert Lead to Student and is accessible within the actor's writable scope. The linked Lead is in Consulting or Trial for the initial enrollment. An Enrolled Lead can also be registered in another eligible intake.
3. The selected intake must have status `upcoming` or `active` and available capacity. When the Lead has recorded course interests, the intake must match one of them. The API rechecks these conditions at submission.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

After a student record has been created through F07/UC-001, the Counselor opens that student's enrollment workflow and proceeds to class-intake selection. This use case starts at class selection; student and guardian details are handled by UC-001.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. **System:** Displays the **Class Intake Capacity** dialog with available intakes for the selected course: class ID, start date, schedule, instructor, current enrollment, and capacity indicator (for example, *16/20 seats*). Full classes are disabled.
2. **Actor:** Selects an available intake that fits the student’s schedule (for example, `IELTS-INT-K25`) and selects **Confirm Enrollment**.
3. **System:** Starts an atomic database transaction and applies `DEC-05` and `DEC-06`: obtains a row-level lock to prevent seat race conditions; rechecks `occupancy < capacity`; verifies that the student has no existing `ACTIVE` registration in this intake; creates an `ACTIVE` record in `registrations`; increments `occupancy` by one; changes the Lead stage to `Enrolled` and records the transition when the Lead was at an earlier stage; writes the audit log entry; and commits the transaction.
4. **System:** Shows registration success in the dialog. Closing it refreshes Lead Details. Student Profile lists registrations separately. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### 6.1 Class intake has reached capacity
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 3 of the basic flow
1. **System:** Detects that all seats have been taken (`occupancy >= capacity`), including due to concurrent enrollment.
2. **System:** Rolls back the transaction and displays **Enrollment Rejected: Class Is Full** with capacity details (for example, 20/20).
3. **Actor:** Selects **Choose Another Class**; the system reloads available intakes.
- **Resolution:** Return to Step 1 of the basic flow.

### 6.2 Student already has an active registration in this intake (409 Conflict)
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 3 of the basic flow
1. **System:** Detects an existing `ACTIVE` registration for this student in the selected intake.
2. **System:** Rolls back the transaction and displays **Duplicate Class Enrollment Conflict** (`409 Conflict`) with student ID and class details.
3. **Actor:** Reviews the student’s class list.
- **Resolution:** The use case ends at the error point.

### 6.3 Lead student or intake no longer eligible
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 3 of the basic flow
1. **System:** Verifies the session, writable scope, student record, and intake status, and detects an ineligible Lead stage, an inactive linked Student, or an intake that is no longer upcoming or active.
2. **System:** Rejects the enrollment request and displays: *“The student or class intake is not currently eligible for enrollment.”*
3. **Actor:** Acknowledges the notification and verifies the student and course details.
- **Resolution:** The use case ends.

### 6.4 Enrollment history or audit write fails
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 4 of the basic flow
1. **System:** Fails to commit the transaction (registration creation, occupancy increase, stage transition to Enrolled, or audit logging).
2. **System:** Rolls back all transactional writes so that no seat is allocated and the lead stage remains unchanged, then displays: *“Enrollment transaction failed. No changes were saved. Please retry.”*
3. **Actor:** Selects **Confirm Enrollment** again to retry.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.5 User cancels intake selection
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 2 of the basic flow
1. **Actor:** Closes the intake selection dialog or selects **Cancel** before confirming.
2. **System:** Closes the dialog without creating a registration, allocating a seat, or modifying the lead stage.
- **Resolution:** The use case ends.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- The student is officially enrolled in the class intake with status `ACTIVE`.
- Class occupancy increases by exactly one and does not exceed capacity. The Lead stage changes to `Enrolled` as a terminal stage that is not rolled back under `DEC-04`.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- If an error occurs, the entire transaction is rolled back. Occupancy does not increase incorrectly, and the Lead stage remains unchanged.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **`DEC-05` and `DEC-06` (Integrity and capacity invariants):** Each enrollment must be performed in a single transaction. Enrollment beyond capacity (`occupancy > capacity`) is prohibited. Financial payment processing is out of scope.

## 9. Related workflows and system behavior
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Required prior workflow | Before enrollment | F07/UC-001 — Convert Lead to Student | Enrollment requires an existing student record. |
| Related follow-on workflow | After enrollment | F07/UC-003 — Cancel Class Registration | A Manager may cancel a registration as a separate goal. |

## 10. Glossary and Terminology
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Term | Definition |
|---|---|
| **Seat Allocation** | The assignment of a reserved seat in a class to a student who has completed enrollment. |

## PA4 implementation and verification
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

The implementation uses `POST /api/leads/:id/registrations`. Full intakes return `409 CLASS_INTAKE_FULL` and duplicate active registrations return `409 DUPLICATE_ACTIVE_REGISTRATION`. The [integrated verification record](../../F_Reports/Weekly_Reports.md#integrated-build-verification) records a passing conversion, enrollment and cancellation flow.
