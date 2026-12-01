# Use-Case Specification: UC-002 — Intake Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F05 — Course Catalog & Intake Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Manager (`ACT-02`) |
| Supporting actors | Admissions Counselor (`ACT-01`) |
| Related functional requirements | FR-029 — Intake schedules and capacity management |

## 1. Brief Description
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how Admissions Managers configure, schedule, and oversee class intakes associated with courses in the catalog. Managers configure intake schedules, start dates, and maximum seat capacity thresholds, while continuously monitoring seat occupancy. The system strictly enforces the capacity invariant ($\text{Occupancy} \le \text{Capacity}$) and rejects any attempt to reduce capacity below the count of already enrolled students (`DEC-06`). Operational search and live seat checking by Counselors during prospective student consultation are handled via **UC-003 – Search Courses & Check Seat Capacity**.

## 2. Actors
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:**
  - **Admissions Manager (`ACT-02`):** Schedules class intakes, specifies start/end dates, sets seat capacity limits, and monitors enrollment occupancy across the institution (`A` scope per `DEC-02`).
- **Supporting actors:**
  - **Admissions Counselor (`ACT-01`):** Views intake schedules in read-only mode to understand upcoming class cohorts.

**Actor relationships:** Manager and Counselor are separate roles with explicit permissions and no generalization between them.

## 3. Preconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The Admissions Manager has successfully authenticated into Nexus CRM (F01).
2. The associated course program exists and is `Active` in the Course Catalog (UC-001).
3. The actor holds the Admissions Manager role (`ACT-02`) with intake administration authority.

## 4. Trigger
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

An Admissions Manager navigates to the **Intake Management** interface to open a new class cohort, update schedule/timing details, adjust seat quotas, or inspect cohort capacity occupancy.

## 5. Basic Flow
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 5.1 Create a Course Intake
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
1. The Admissions Manager opens the **Intake Management** section.
2. The system renders the current roster of active, upcoming, and closed intakes.
3. The manager clicks **Add Intake**.
4. The system presents the Intake Scheduling Form.
5. The manager selects an active course from the catalog dropdown.
6. The manager specifies the intake parameters:
   - Intake Code (e.g., `INTK-2026-IELTS-01`)
   - Start Date and Expected End Date (validated: End Date > Start Date)
   - Class Schedule (e.g., Mon-Wed-Fri 18:00–20:00) and one or more schedule slots (weekday/weekend morning, afternoon or evening)
   - Maximum Seat Capacity (integer $> 0$)
7. The manager submits the form.
8. The system validates the dates and capacity limits.
9. The system persists the intake, links it to the selected course, sets status to `Upcoming`, and logs an audit record as an internal system audit event.
10. The system displays a confirmation notification and refreshes the intake grid.

### 5.2 View and Update a Course Intake
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
1. The Admissions Manager opens the Intake Management console.
2. The manager selects an existing intake record and clicks **Edit**.
3. The system presents editable fields (schedule, dates, capacity ceiling).
4. The manager modifies the parameters and submits the changes.
5. The system verifies that the updated capacity is not less than the current enrolled student count (`DEC-06`).
6. The system commits the updates and refreshes the intake details view.

### 5.3 Inspect Intake Capacity & Occupancy Status
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
1. The Admissions Manager opens the Intake Capacity Monitoring dashboard.
2. For each intake cohort, the system displays:
   - Configured Capacity
   - Active Enrolled Students Count ($\text{Occupancy}$)
   - Remaining Seats ($\text{Capacity} - \text{Occupancy}$)
   - Cohort Status (`Upcoming`, `Active`, `Closed`)
3. The manager audits seat utilization to ensure the capacity invariant ($\text{Occupancy} \le \text{Capacity}$) is maintained.

## 6. Alternative Flows and Exceptions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### A1. Incomplete or Missing Intake Data
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 8 of 5.1 or Step 5 of 5.2.
1. The system detects missing mandatory fields (e.g., blank start date or zero capacity).
2. The system rejects the submission with validation warnings.
3. The manager inputs the missing information and resubmits.

### A2. Invalid Date Constraints
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 8 of 5.1.
1. The system detects that the specified End Date is earlier than or equal to the Start Date.
2. The system rejects the input: *"End Date must be chronologically after Start Date."*
3. The manager corrects the dates and resubmits.

### A3. Associated Course Inactive or Not Found
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 5 of 5.1.
1. The selected course has been hidden (`is_active = false`) or does not exist.
2. The system rejects intake creation: *"Cannot schedule intakes for inactive or unavailable courses."*
3. The manager selects an active course or activates the course in UC-001.

### A4. Unauthorized Modification Attempt
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Any create or edit action.
1. An Admissions Counselor attempts to invoke intake creation or modification endpoints.
2. Under `DEC-02` (`Create/edit/hide catalog/intakes: Counselor: Deny`), the system denies the action with `403 Forbidden`.
3. No intake parameters are modified.

### A5. Redirection of Counselor Search to UC-003
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** When an Admissions Counselor accesses the catalog to find seats for a lead.
1. The system detects an operational inquiry regarding seat availability for student consultation.
2. The system routes the user to **UC-003 – Search Courses & Check Seat Capacity**.

### A6. Capacity Ceiling Violation During Modification (DEC-06)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 5 of 5.2.
1. A manager attempts to reduce the capacity of an existing intake to a value lower than the number of currently enrolled students ($\text{New Capacity} < \text{Occupancy}$).
2. Under `DEC-06`, the system blocks the update with a `409 Conflict` error: *"Configured capacity cannot be reduced below the active registration count."*
3. The intake capacity remains unchanged.

### A7. Concurrent Modification Conflict
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 6 of 5.2.
1. Another manager updates the intake parameters simultaneously.
2. The system detects a version collision (`409 Conflict`).
3. The system alerts the user and prompts them to reload the latest cohort data.

### A8. Intake or audit save fails
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If persistence or required audit fails, roll back all intake changes. Capacity and existing registrations remain unchanged. Keep unsent form data and offer Retry.

### A9. Manager cancels intake editing
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Closing the form before submission discards unsent changes and returns to the intake list without changing dates or capacity.

## 7. Postconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The new intake is persisted and associated with its parent course.
- Updated schedules and capacity figures are committed and immediately reflected across search (UC-003) and enrollment (F07).
- The capacity invariant $\text{Occupancy} \le \text{Capacity}$ is preserved.
- An immutable audit trail is logged by the system in the audit log.

### Minimal Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- Invalid capacity reductions or malformed dates produce no partial database writes.
- Existing intake records and active student registrations remain intact.

## 8. Special Requirements
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Two-Role Authorization (`DEC-02`):** Intake configuration is restricted to Admissions Managers (`ACT-02`).
- **Capacity Upper Bound (`DEC-06`):** Active registrations cannot exceed the configured capacity. Capacity reductions below occupancy are strictly blocked.
- **Prohibition of Hard Deletion (`DEC-02`):** Intakes cannot be hard-deleted; completed or cancelled intakes are marked with appropriate lifecycle statuses (`Closed` / `Cancelled`).
- **Timezone Standardization:** Dates and times are stored in UTC and rendered in local time `Asia/Ho_Chi_Minh` (GMT+7).

## 9. Extension Points and Related Use Cases
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Extension Point | Related Use Case | Condition / Behavior |
|---|---|---|---|
| Authentication precondition | Before access | F01/UC-002 — Log In | Staff member must hold an active authenticated session.; authentication is a precondition, not a formal `include`. |
| Related use case | Parent course definition | F05 / UC-001 – Course Catalog Management | Intakes are scheduled under courses defined in the master catalog. |
| Related use case | Counselor seat search | F05 / UC-003 – Search Courses & Check Seat Capacity | Exposes live seat counts to counselors advising prospective students. |
| Related use case | Seat reservation & enrollment | F07 / UC-002 – Enroll in a Class Intake and Check Seat Capacity | Validates $\text{Occupancy} < \text{Capacity}$ before allocating a seat. |

## 10. UI Prototype Evidence
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 10.1 Prototype Evidence Artifact
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen Name | Flow Step(s) / Branch | Screenshot Path | Prototype Source |
|---|---|---|---|---|
| **UI-01** | Intake Management & Capacity Allocation | Basic Flow Steps 1–10; Alternative Flows A1, A2, A6 | `../Prototypes/F05/UC-002/UI-01_Intake-Management-And-Capacity-Allocation.png` | PNG render of Nexus CRM UI prototype |

![UI-01 — Intake Management & Capacity Allocation](../Prototypes/F05/UC-002/UI-01_Intake-Management-And-Capacity-Allocation.png)

### 10.2 Basic Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | Description | Expected UI Elements |
|---|---|---|
| Intake Management Index | List of scheduled intakes grouped by course program. | Course name, intake code, start date, schedule, capacity bar, enrolled count, status badge. |
| Intake Configuration Modal | Form for setting cohort dates and seat quotas. | Course selector, intake code, date pickers, schedule text, seat capacity number input, submit button. |

### 10.3 Alternative Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Flow | Required UI Evidence |
|---|---|
| A1 – Required Fields Missing | Validation warnings highlighted under blank intake code or capacity fields. |
| A2 – Invalid Date Range | Alert callout: *"End Date must be chronologically after Start Date."* |
| A6 – Capacity Conflict Dialog | `409 Conflict` modal: *"Cannot reduce capacity to X because Y students are already enrolled."* |

## 11. Open Questions and Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 11.1 Approved Architectural Rules (DEC-02 & DEC-06)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Capacity Reduction Rule (`DEC-06`):** An intake's capacity cannot be reduced below its current count of active student registrations under any circumstances (`409 Conflict`).
2. **Intake Management Role (`DEC-02`):** Admissions Managers (`ACT-02`) possess exclusive authority to schedule, modify, and close intakes across the institution. Counselors have read-only visibility.
3. **No Hard Deletion:** Intakes with historical enrollments cannot be deleted; obsolete intakes transition to `Closed` status.

### 11.2 Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term | Definition |
|---|---|
| **Intake (Class Cohort)** | A specific scheduled delivery of a course program with designated start/end dates. |
| **Capacity** | The configured maximum number of students that can be enrolled in an intake. |
| **Occupancy** | The current count of active, non-cancelled student registrations in an intake. |
| **Remaining Seats** | Available seating calculated as $\text{Capacity} - \text{Occupancy}$. |
| **Capacity Invariant** | Non-negotiable architectural invariant ensuring $\text{Occupancy} \le \text{Capacity}$ at all times. |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### A1 Incomplete or Missing Intake Data
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-ALT-01.png)

![A1 Incomplete or Missing Intake Data](../Prototypes/F05/UC-002/UI-ALT-01.png)

### A2 Invalid Date Constraints
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-ALT-02.png)

![A2 Invalid Date Constraints](../Prototypes/F05/UC-002/UI-ALT-02.png)

### A3 Associated Course Inactive or Not Found
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-ALT-03.png)

![A3 Associated Course Inactive or Not Found](../Prototypes/F05/UC-002/UI-ALT-03.png)

### A4 Unauthorized Modification Attempt
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-ALT-04.png)

![A4 Unauthorized Modification Attempt](../Prototypes/F05/UC-002/UI-ALT-04.png)

### A5 Redirection of Counselor Search to UC-003
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-ALT-05.png)

![A5 Redirection of Counselor Search to UC-003](../Prototypes/F05/UC-002/UI-ALT-05.png)

### A6 Capacity Ceiling Violation During Modification (DEC-06)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-ALT-06.png)

![A6 Capacity Ceiling Violation During Modification (DEC-06)](../Prototypes/F05/UC-002/UI-ALT-06.png)

### A7 Concurrent Modification Conflict
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-ALT-07.png)

![A7 Concurrent Modification Conflict](../Prototypes/F05/UC-002/UI-ALT-07.png)

### A8 Intake or audit save fails
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-ALT-08.png)

![A8 Intake or audit save fails](../Prototypes/F05/UC-002/UI-ALT-08.png)

### A9 Manager cancels intake editing
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-ALT-09.png)

![A9 Manager cancels intake editing](../Prototypes/F05/UC-002/UI-ALT-09.png)

### Basic flow Intake configuration form
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-002/UI-BASIC-01.png)

![Basic flow Intake configuration form](../Prototypes/F05/UC-002/UI-BASIC-01.png)

