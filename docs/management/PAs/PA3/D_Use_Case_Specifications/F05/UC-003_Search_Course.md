# Use-Case Specification: UC-003 — Search Courses & Check Seat Capacity
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F05 — Course Catalog & Intake Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`) |
| Supporting actors | Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-030 — Course search and seat availability |

## 1. Brief Description
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case allows admissions staff—primarily Admissions Counselors—to dynamically search and filter available courses based on prospective students' educational requirements, schedule preferences, and proficiency levels. The system displays comprehensive course specifications alongside live intake cohorts, showing class schedules, total seat capacity, and current remaining seats. This read-only operational tool enables counselors to provide real-time, accurate consultation and verify cohort availability before initiating class enrollment (F07).

## 2. Actors
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Actor ID | Actor | Responsibility |
|---|---|---|
| **ACT-01** | Admissions Counselor | Primary actor; queries courses, applies multi-criteria filters, and inspects real-time intake seat availability during student consultation. |
| **ACT-02** | Admissions Manager | Supporting actor; accesses course search and capacity metrics across team and organizational scope. |

**Actor relationships:** Manager and Counselor are separate roles with explicit permissions and no generalization between them.

## 3. Preconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The staff member has successfully authenticated into Nexus CRM (F01).
2. The staff member holds Counselor (`ACT-01`) or Manager (`ACT-02`) permissions.
3. Active course programs exist in the catalog (UC-001) and scheduled intakes have been configured (UC-002).

## 4. Trigger
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

An Admissions Counselor needs to identify appropriate course options and verify open seats in upcoming intakes while consulting with a prospective student.

## 5. Basic Flow
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The counselor opens the **Course Search & Seat Availability** module.
2. The system renders the search interface with multi-criteria filtering controls.
3. The counselor inputs search criteria based on student preferences:
   - Keywords or Curriculum Track (e.g., "IELTS Intensive", "General English")
   - Target Learning Level (e.g., Intermediate, Advanced)
   - Preferred Schedule (e.g., Weekend, Weekday Evenings)
   - Expected Start Month / Quarter
4. The counselor submits the query.
5. The system validates the filter parameters and retrieves all matching `Active` courses.
6. The system displays the matching courses summary (title, level, duration, base tuition).
7. The counselor selects a course to expand its upcoming class cohorts.
8. The system retrieves real-time cohort information:
   - Intake Code & Start Date
   - Detailed Class Schedule
   - Total Seat Capacity
   - Currently Enrolled Student Count ($\text{Occupancy}$)
   - Remaining Open Seats ($\text{Capacity} - \text{Occupancy}$)
   - Seat Availability Indicator (`Full` at 0 seats, `Limited` at 1 to 3, `Available` above 3)
9. The counselor reviews the options with the prospective student.
10. The use case ends without modifying any catalog, intake, or enrollment records.

## 6. Alternative Flows and Exceptions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### A1. Empty Filter Query (Default Listing)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 4.
1. The counselor clicks search without entering any specific filter criteria.
2. The system retrieves and displays the default listing of all currently active courses and upcoming intakes.
3. The counselor proceeds with browsing the general catalog.

### A2. No Courses Match Criteria
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 5.
1. The system finds no courses matching the submitted combination of level, schedule, and keywords.
2. The system renders an empty state: *"No courses found matching your criteria. Try adjusting or clearing some filters."*
3. The counselor broadens the search criteria and submits again.

### A3. Course Has No Upcoming Intakes
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 7.
1. The selected course has active catalog specifications but has no upcoming intakes scheduled in UC-002.
2. The system displays course syllabus details but displays a cohort notice: *"No active intakes currently scheduled for this course. Please contact an Admissions Manager."*
3. The counselor informs the prospective student.

### A4. Selected Intake Is Full (Zero Remaining Seats)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 8.
1. The selected intake has reached its maximum capacity ($\text{Occupancy} = \text{Capacity}$).
2. The system displays the intake badge as `Full (0 seats remaining)`.
3. The system warns that new registrations cannot be accommodated for this cohort unless another student cancels.
4. The counselor recommends alternative cohorts or adjacent course schedules.

### A5. Server or Network Retrieval Error
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 5 or Step 8.
1. The system encounters a database timeout while fetching live seat counts.
2. The system displays an error banner with a **Refresh Availability** button.
3. The counselor clicks Refresh to retry the query.

## 7. Postconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The counselor inspects accurate, real-time course descriptions and intake seat counts.
- Cohort seat availability is confirmed prior to promising registration to the student.
- The use case remains completely read-only; no database records are altered.

### Minimal Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- System errors or failed queries do not modify any catalog or registration data.
- The system never displays cached zero-seat intakes as available.

## 8. Special Requirements
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Two-Role Visibility (`DEC-02`):** Accessible application-wide by Admissions Counselors (`ACT-01`) and Admissions Managers (`ACT-02`).
- **Live Capacity Calculation (`DEC-06`):** Remaining seats must be computed dynamically ($\text{Capacity} - \text{Occupancy}$) based on active registrations, excluding cancelled students.
- **Capacity Upper Bound:** Strictly enforces that $\text{Occupancy} \le \text{Capacity}$.
- **Read-Only Invariant:** Searching and viewing seat capacity does not lock, reserve, or allocate seats.

## 9. Extension Points and Related Use Cases
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Extension Point | Related Use Case | Condition / Behavior |
|---|---|---|---|
| Authentication precondition | Before access | F01/UC-002 — Log In | Staff member must hold an active authenticated session.; authentication is a precondition, not a formal `include`. |
| Related use case | Data provider | F05 / UC-001 – Course Catalog Management | Supplies master course descriptions, levels, and base tuition. |
| Related use case | Data provider | F05 / UC-002 – Intake Management | Supplies intake schedules, cohort dates, and seat capacities. |
| Related use case | Automated alternative | F05 / UC-004 – Generate Rule-Based Course Suggestions | Generates automated, rule-based course recommendations matched against student profile data. |
| Related use case | Subsequent action | F07 / UC-002 – Enroll in a Class Intake and Check Seat Capacity | Proceeds to book a verified available seat during formal student registration. |

## 10. UI Prototype Evidence
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 10.1 Prototype Evidence Artifact
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen Name | Flow Step(s) / Branch | Screenshot Path | Prototype Source |
|---|---|---|---|---|
| **UI-01** | Course Search & Real-time Seat Availability | Basic Flow Steps 1–9; Alternative Flows A2, A4 | `../Prototypes/F05/UC-003/UI-01_Course-Search-And-Real-Time-Seat-Availability.png` | PNG render of Nexus CRM UI prototype |

![UI-01 — Course Search & Real-time Seat Availability](../Prototypes/F05/UC-003/UI-01_Course-Search-And-Real-Time-Seat-Availability.png)

### 10.2 Basic Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | Description | Expected UI Elements |
|---|---|---|
| Course Search & Filter Bar | Multi-parameter filter panel at top of catalog view. | Keyword input, level dropdown, schedule selector, search button, clear filters link. |
| Course & Intake Card Grid | Card view displaying course details with expandable cohorts. | Course title, level badge, tuition tag, cohort list, seat counter (`X / Y seats`), status badge. |

### 10.3 Alternative Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Flow | Required UI Evidence |
|---|---|
| A2 – Empty Search State | Clean placeholder graphic with message: *"No matching courses found."* |
| A3 – No Intakes Notice | Cohort accordion displaying: *"No upcoming cohorts currently scheduled."* |
| A4 – Full Cohort Badge | Red badge indicating `Full (0 seats left)` with registration button disabled. |

## 11. Open Questions and Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 11.1 Approved Architectural Rules (DEC-02 & DEC-06)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Shared Catalog Scope (`DEC-02`):** Unlike leads (which are team- or owner-scoped), the course catalog and intake schedules are visible application-wide to all counselors and managers to facilitate flexible cross-center scheduling.
2. **Dynamic Seat Computation (`DEC-06`):** Remaining seats are computed dynamically from active registrations. Cancellations immediately restore seat availability.
3. **No Automatic Hold:** Viewing an intake does not create a provisional seat hold; seats are allocated only upon executing F07 / UC-002.

### 11.2 Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term | Definition |
|---|---|
| **Course Search** | Multi-criteria query interface allowing counselors to filter educational programs. |
| **Intake Cohort** | Scheduled occurrence of a course with defined start date, timetable, and capacity limit. |
| **Remaining Seats** | Number of open spots available for new student enrollments ($\text{Capacity} - \text{Occupancy}$). |
| **Seat Availability** | Status reflecting whether a cohort can accept new registrations (`Available`, `Limited`, `Full`). |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### A1 Empty Filter Query (Default Listing)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-003/UI-ALT-01.png)

![A1 Empty Filter Query (Default Listing)](../Prototypes/F05/UC-003/UI-ALT-01.png)

### A2 No Courses Match Criteria
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-003/UI-ALT-02.png)

![A2 No Courses Match Criteria](../Prototypes/F05/UC-003/UI-ALT-02.png)

### A3 Course Has No Upcoming Intakes
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-003/UI-ALT-03.png)

![A3 Course Has No Upcoming Intakes](../Prototypes/F05/UC-003/UI-ALT-03.png)

### A4 Selected Intake Is Full (Zero Remaining Seats)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-003/UI-ALT-04.png)

![A4 Selected Intake Is Full (Zero Remaining Seats)](../Prototypes/F05/UC-003/UI-ALT-04.png)

### A5 Server or Network Retrieval Error
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-003/UI-ALT-05.png)

![A5 Server or Network Retrieval Error](../Prototypes/F05/UC-003/UI-ALT-05.png)

