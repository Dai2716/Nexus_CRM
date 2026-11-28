# Use-Case Specification: UC-003 — Schedule a Placement Test or Trial Class
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

**PA3 baseline** — Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F06 — Activity & Task Management |
| Version / date | PA4 revision / 2026-11-28 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-034 — Placement-test and trial-class appointment scheduling |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

This use case allows an Admissions Counselor or Manager to schedule a placement test or trial class for a lead. The system validates the appointment interval, prevents scheduling conflicts for the proctor or student under `DEC-09`, and records the event in the Lead timeline.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. The staff member is signed in to Nexus CRM with a valid session (F01/UC-002 — Log In).
2. The Lead is within scheduling scope, is active and has stage `consulting` or `trial`.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

The lead agrees to take a placement test or attend a trial class.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. **Actor:** On Lead Details, selects **Schedule Placement Test / Trial Class**.
2. **System:** Displays the **Placement Test / Trial Class** modal and pre-populates the student and course of interest.
3. **Actor:** Selects the appointment type, date, start and end times, room, and assigned proctor. A Counselor can select themselves or an active Counselor on the same team. A Manager must explicitly select an active Counselor on the same team.
4. **System:** Validates the time and conflicts under `DEC-09`: end time must be after start time (`end_time > start_time`); the selected proctor or the same Lead or linked Student must have no overlapping `scheduled` appointment.
5. **System:** Commits the `scheduled` appointment, Lead timeline entry, call reminder for the assigned Counselor, and audit event in one transaction. The appointment is visible in the scoped calendar. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### 6.1 Overlapping appointment (409 Conflict)
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 4 of the basic flow
1. **System:** Detects that the proctor or student has another `SCHEDULED` appointment overlapping by at least one minute.
2. **System:** Rejects the appointment with `409 Conflict` and displays the **Appointment Time Conflict** dialog with the conflicting time and staff member.
3. **Actor:** Selects **Choose Another Time**, changes the time or assigned staff member, and submits again.
- **Resolution:** Return to Step 3 of the basic flow.

### 6.2 Invalid start and end interval
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 4 of the basic flow
1. **System:** Detects that `end_time <= start_time`.
2. **System:** Displays: *“The end time must be later than the start time.”*
3. **Actor:** Enters a valid end time.
- **Resolution:** Return to Step 3 of the basic flow.

### 6.3 Session scope or Lead no longer valid
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 1 or Step 4 of the basic flow
1. **System:** Detects that the staff session has expired, the lead was reassigned, or the lead record is no longer active.
2. **System:** Rejects the appointment creation and displays: *“Your session has expired or you do not have permission to schedule appointments for this lead.”*
3. **Actor:** Acknowledges the notice and re-authenticates or returns to the Lead List.
- **Resolution:** The use case ends.

### 6.4 Appointment reminder or audit save fails
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 5 of the basic flow
1. **System:** Fails to atomically commit the appointment record, timeline entry, follow-up reminder, or audit log.
2. **System:** Rolls back all database operations, preserves the entered appointment parameters in the dialog, and displays: *“An error occurred while saving the appointment. Please check connection and retry.”*
3. **Actor:** Selects **Confirm Appointment** again to retry.
- **Resolution:** Return to Step 5 of the basic flow.

### 6.5 User cancels scheduling
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 3 of the basic flow
1. **Actor:** Closes the scheduling dialog or selects **Cancel** without confirming.
2. **System:** Discards all unsaved inputs and closes the dialog without creating an appointment, reminder, or timeline event.
- **Resolution:** The use case ends.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- The appointment is confirmed without a scheduling conflict for the assigned staff member or student.
- The event appears in the timeline and the Counselor’s calendar.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- No appointment is created if a scheduling conflict or system error occurs.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Appointment invariants (`DEC-09`):** The same proctor or student cannot have overlapping appointments. Completing a test or trial class does not automatically change the student’s status to `Enrolled`; the result is contextual information for admissions counseling.

## 9. Related workflows and system behavior
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validates active user authentication and session validity prior to executing use case actions. |
| System behavior | Appointment creation / update | F06/UC-001 — Log Lead Interaction & Timeline | Timeline updates are part of the appointment flow. |

## 10. Glossary and Terminology
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Term | Definition |
|---|---|
| **Placement Test** | An entry assessment used to place a student at the appropriate level for a course. |

## PA4 implementation and verification
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

The scheduling form interprets times as GMT+7 and the timeline and calendar format them in `Asia/Ho_Chi_Minh`. The [integrated verification record](../../F_Reports/Weekly_Reports.md#integrated-build-verification) records passing scheduling and pre-submit dialog cancellation. The team confirmed completion of browser UI acceptance.
