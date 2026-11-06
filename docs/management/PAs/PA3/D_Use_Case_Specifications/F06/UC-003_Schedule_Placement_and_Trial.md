# Use-Case Specification: UC-003 — Schedule a Placement Test or Trial Class
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F06 — Activity & Task Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-06: Activity & Task Management (F06), FR-04: Admission Pipeline Management (F04) |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This use case allows an Admissions Counselor or Manager to schedule a placement test or trial class for a lead. The system validates the appointment interval, prevents scheduling conflicts for the proctor or student under `DEC-09`, and records the event in the Lead timeline.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. The staff member is signed in to Nexus CRM with a valid session (F01/UC-002 — Log In).
2. The Lead is at an appropriate admission pipeline stage, usually `Consulting` or `Trial`.

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The lead agrees to take a placement test or attend a trial class.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** On Lead Details, selects **Schedule Placement Test / Trial Class** [UI-01].
2. **System:** Displays the **Placement Test / Trial Class** modal and pre-populates the student and course of interest [UI-01].
3. **Actor:** Selects appointment type (Placement Test or Trial Class), date, start and end times, room, and assigned proctor/Counselor [UI-01].
4. **System:** Validates the time and conflicts under `DEC-09`: end time must be after start time (`end_time > start_time`); the assigned staff member and student must not have another `SCHEDULED` appointment overlapping on the same day.
5. **System:** Saves the appointment with status `SCHEDULED`, adds an event to the Lead activity timeline, and creates a reminder task for the Counselor to call before the appointment. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Overlapping appointment (409 Conflict)
- **Branch point:** Step 4 of the basic flow
1. **System:** Detects that the proctor or student has another `SCHEDULED` appointment overlapping by at least one minute.
2. **System:** Rejects the appointment with `409 Conflict` and displays the **Appointment Time Conflict** dialog with the conflicting time and staff member [UI-02].
3. **Actor:** Selects **Choose Another Time**, changes the time or assigned staff member, and submits again.
- **Resolution:** Return to Step 3 of the basic flow.

### 6.2 Invalid start and end interval
- **Branch point:** Step 4 of the basic flow
1. **System:** Detects that `end_time <= start_time`.
2. **System:** Displays: *“The end time must be later than the start time.”*
3. **Actor:** Enters a valid end time.
- **Resolution:** Return to Step 3 of the basic flow.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- The appointment is confirmed without a scheduling conflict for the assigned staff member or student.
- The event appears in the timeline and the Counselor’s calendar.

### Minimal guarantee / failure outcome
- No appointment is created if a scheduling conflict or system error occurs.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Appointment invariants (`DEC-09`):** The same proctor or student cannot have overlapping appointments. Completing a test or trial class does not automatically change the student’s status to `Enrolled`; the result is contextual information for admissions counseling.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validate the active session; this is not a formal `include`. |
| System behavior | Appointment creation / update | F06/UC-001 — Log Lead Interaction & Timeline | Timeline updates are part of the appointment flow; they are not a separate `extend` use case. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Schedule Placement Test / Trial Class dialog | Basic Flow Steps 1, 2, 3, 5 | [Open PNG](../Prototypes/F06/UC-003/UI-01_Schedule-Placement-Test-Or-Trial-Class.png) | [PNG preview](../Prototypes/F06/UC-003/UI-01_Schedule-Placement-Test-Or-Trial-Class.png) |
| **UI-02** | Appointment Time Conflict notice (409 Conflict) | Alternative Flow 6.1 | [Open PNG](../Prototypes/F06/UC-003/UI-02_Appointment-Time-Conflict.png) | [PNG preview](../Prototypes/F06/UC-003/UI-02_Appointment-Time-Conflict.png) |

![UI-01 — Schedule Placement Test / Trial Class dialog](../Prototypes/F06/UC-003/UI-01_Schedule-Placement-Test-Or-Trial-Class.png)

![UI-02 — Appointment Time Conflict notice (409 Conflict)](../Prototypes/F06/UC-003/UI-02_Appointment-Time-Conflict.png)

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Placement Test** | An entry assessment used to place a student at the appropriate level for a course. |
