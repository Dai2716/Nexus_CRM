# Use-Case Specification: UC-002 — Record Placement / Trial Results
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F04 — Admission Pipeline Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`) |
| Supporting actors | Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-026 — Placement-test and trial-class results |

## 1. Brief Description
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case allows authorized admissions staff (Admissions Counselors and Admissions Managers) to record and evaluate the outcomes of a prospective student's placement test or trial-class session. The recorded evaluation (proficiency score, recommended level, instructor comments) is linked directly to the lead and appointment record to guide subsequent course selection and enrollment consultation. Recording a successful assessment outcome provides evidentiary support but does not automatically enroll the lead; enrollment remains strictly subject to class registration and seat capacity validation (F07).

## 2. Actors
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:**
  - **Admissions Counselor (`ACT-01`):** Enters test scores, evaluation rubrics, and instructor feedback for leads within personal ownership scope (`O`).
- **Supporting actors:**
  - **Admissions Manager (`ACT-02`):** Reviews and oversees assessment outcomes across the supervised team scope (`T`), and resolves assessment discrepancies.

**Actor relationships:** Manager and Counselor are separate roles with explicit permissions and no generalization between them.

## 3. Preconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The staff member has successfully authenticated into Nexus CRM (F01).
2. The staff member has authorization to access the corresponding lead (`O` for Counselor, `T` for Manager).
3. A placement-test or trial-class appointment exists in `Scheduled` status under F06.
4. The appointment start time has arrived or the session has concluded.
5. The lead record and appointment entity are active and valid.

## 4. Trigger
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

An Admissions Counselor or Manager opens a scheduled placement-test or trial-class appointment after the session and clicks **Record Result**.

## 5. Basic Flow
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The staff member navigates to the lead's detail page or appointment schedule view.
2. The system renders the lead profile, activity timeline, and scheduled appointments.
3. The staff member selects the relevant placement test or trial class session.
4. The system displays appointment details and presents the **Record Assessment Result** action.
5. The staff member clicks **Record Assessment Result**.
6. The system displays the assessment outcome entry form.
7. The staff member inputs the evaluation details:
   - Assessment Outcome / Score (e.g., numeric score, band score).
   - Assessed Proficiency / Recommended Learning Level (e.g., Beginner, Intermediate, IELTS 6.5).
   - Instructor / Evaluator Observations and Feedback.
   - Internal Admissions Recommendations.
8. The staff member submits the result form.
9. The system validates the entered data and verifies user permissions.
10. The system atomically saves the result, transitions the appointment status to `Completed` (`DEC-09`), attaches the outcome to the lead timeline, and triggers an audit log as an internal system audit event.
11. The system displays a success confirmation and refreshes the appointment view.

## 6. Alternative Flows and Exceptions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### A1. Required Information Is Missing
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 9.
1. The system detects that mandatory fields (e.g., assessment score or recommended level) are blank.
2. The system flags the invalid input fields and displays inline validation error messages.
3. The staff member fills in the required fields and clicks submit again.
4. The use case resumes at Step 9.

### A2. Invalid Format or Out-of-Range Score
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 9.
1. The system detects that the entered score violates grading constraints (e.g., negative score, score exceeding scale ceiling, or non-numeric characters).
2. The system rejects the submission with a validation alert.
3. The staff member corrects the score and resubmits.
4. The use case resumes at Step 9.

### A3. Appointment Record Not Found
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 3.
1. The selected appointment record has been deleted or cannot be located in the database.
2. The system returns a `404 Not Found` error and alerts the staff member.
3. No result record is created, and the staff member is redirected to the lead timeline.

### A4. Appointment Ineligible for Result Recording (DEC-09)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 4.
1. The system checks appointment status and scheduled timing:
   - If the appointment is in `Cancelled` status: under `DEC-09`, cancelled appointments already require a cancellation reason and cannot accept completion results. The system disables result entry and notifies: *"Cancelled appointments cannot receive assessment results."*
   - If the appointment is already marked `Completed`: the system prevents duplicate result entry, directing the user to edit existing results if authorized.
   - If the scheduled start time is in the future: the system warns that the session has not occurred yet.
2. No result is saved, and the use case terminates.

### A5. Unauthorized Data Access
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Any access step.
1. The system detects that the lead or appointment belongs to another counselor outside the actor's scope (and actor is not a Manager for that team).
2. The system denies the request with `403 Forbidden`.
3. No sensitive student assessment information is disclosed.

### A6. Concurrent Modification Conflict
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 10.
1. Another staff member (e.g., supervising Manager) updates or submits results for the same appointment concurrently.
2. The system detects an optimistic lock / version conflict (`409 Conflict`).
3. The system warns the user, displays the latest saved data, and prevents silent overwrites.

### A7. Database Transaction Failure
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 10.
1. The system encounters an infrastructure or database error during the save operation.
2. The database transaction rolls back completely.
3. The system alerts the user that the result could not be saved and invites a retry.

### A8. Save or audit failure
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If the result or required audit write fails, roll back the operation, retain unsent assessment input and show a retryable error. Do not mark a failed result as saved.

### A9. User cancels result entry
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before submitting, close the result form without saving. Preserve the prior assessment, appointment and Lead stage.

## 7. Postconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The placement-test or trial-class assessment outcome is persisted and permanently linked to the lead and appointment.
- Appointment status is updated to `Completed` (`DEC-09`).
- Assessment details and evaluator notes appear on the lead's activity timeline.
- The lead stage remains in `Trial` or `Consulting`; recording results does not automatically change the pipeline stage to `Enrolled`.

### Minimal Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- Incomplete, cancelled, or failed attempts produce no partial or corrupted result records.
- Existing lead and appointment data remain unaltered.
- Unauthorized personnel cannot inspect or record student scores.

## 8. Special Requirements
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Two-Role Authorization:** Controlled under Counselor (`O`) and Manager (`T`) scopes. Administrative oversight is handled by Admissions Managers.
- **Appointment Invariant (`DEC-09`):** Completion strictly requires an assessment result; cancellation strictly requires a reason. A cancelled appointment cannot be completed.
- **Pipeline Boundary:** Assessment recording provides decision support only. Moving to `Enrolled` requires separate student registration under F07.
- **Auditability:** Score inputs, level recommendations, and notes are logged by the system in the audit log with author identity and timestamp.
- **Timezone Standardization:** UTC persistence with presentation in `Asia/Ho_Chi_Minh` (GMT+7).

## 9. Extension Points and Related Use Cases
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Extension Point | Related Use Case | Condition / Behavior |
|---|---|---|---|
| Authentication precondition | Before operation | F01/UC-002 — Log In | Staff member must hold an active authenticated session.; authentication is a precondition, not a formal `include`. |
| Related use case | Preceding appointment | F06 / UC-003 – Schedule Placement and Trial | Provides the scheduled session that is evaluated in this use case. |
| Related use case | Subsequent pipeline move | F04 / UC-001 – Pipeline Stage Transitions | Recorded level outcomes inform whether to advance the lead in the pipeline. |
| Related use case | Course recommendation | F05 / UC-004 – Generate Rule-Based Course Suggestions | Assessed proficiency level is consumed as matching input for course fit. |
| Related use case | Registration & Enrollment | F07 / UC-002 – Enroll in a Class Intake and Check Seat Capacity | Placement level validates course prerequisite compliance before class booking. |

## 10. UI Prototype Evidence
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 10.1 Prototype Evidence Artifact
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen Name | Flow Step(s) / Branch | Screenshot Path | Prototype Source |
|---|---|---|---|---|
| **UI-01** | Placement & Trial Assessment Result Form | Basic Flow Steps 5–11; Alternative Flows A1, A2, A4 | `../Prototypes/F04/UC-002/UI-01_Placement-And-Trial-Assessment-Result-Form.png` | PNG render of Nexus CRM UI prototype |

![UI-01 — Placement & Trial Assessment Result Form](../Prototypes/F04/UC-002/UI-01_Placement-And-Trial-Assessment-Result-Form.png)

### 10.2 Basic Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | Description | Expected UI Elements |
|---|---|---|
| Appointment Assessment Screen | Detail modal or dedicated page for logging test outcomes. | Appointment header, lead name, test date, score field, recommended level selector, notes, Submit button. |
| Result Confirmation Banner | Inline toast or badge confirming completed status. | Success checkmark, updated appointment status badge (`Completed`), timeline entry. |

### 10.3 Alternative Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Flow | Required UI Evidence |
|---|---|
| A1 – Required Fields Missing | Field-level validation highlights on empty score and recommended level fields. |
| A2 – Invalid Score Format | Warning callout: *"Score must be a valid numeric value within the approved scale."* |
| A4 – Ineligible Appointment Alert | Informational alert: *"This appointment is Cancelled and cannot receive assessment results."* |
| A6 – Concurrent Modification Banner | Conflict alert prompting the user to refresh and view latest submitted evaluation. |

## 11. Open Questions and Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 11.1 Approved Architectural Rules (DEC-02 & DEC-09)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Appointment Lifecycle Rules (`DEC-09`):** Appointment status progression is deterministic: `Scheduled` $\rightarrow$ `Completed` (with mandatory result) OR `Scheduled` $\rightarrow$ `Cancelled` (with mandatory cancellation reason). Cancelled appointments cannot transition to `Completed`.
2. **Access Control (`DEC-02`):** Counselors record and update results for assigned leads (`O`). Admissions Managers supervise and can review/edit results across their team (`T`).
3. **No Automatic Enrollment:** F04 recording never triggers an automatic transition to `Enrolled`. Enrollment requires atomic class seat allocation in F07.

### 11.2 Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term | Definition |
|---|---|
| **Placement Test** | Diagnostic test to evaluate prospective student proficiency prior to course enrollment. |
| **Trial Class** | Sample learning session attended by a lead to experience classroom pedagogy. |
| **Assessment Outcome** | Numerical score, CEFR/IELTS equivalent band, or proficiency level determined by the evaluator. |
| **Recommended Level** | Suggested curriculum level matching the student's evaluated competency. |
| **Scheduled Appointment** | An active appointment booked under F06 eligible to receive completion results. |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### A1 Required Information Is Missing
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-ALT-01.png)

![A1 Required Information Is Missing](../Prototypes/F04/UC-002/UI-ALT-01.png)

### A2 Invalid Format or Out-of-Range Score
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-ALT-02.png)

![A2 Invalid Format or Out-of-Range Score](../Prototypes/F04/UC-002/UI-ALT-02.png)

### A3 Appointment Record Not Found
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-ALT-03.png)

![A3 Appointment Record Not Found](../Prototypes/F04/UC-002/UI-ALT-03.png)

### A4 Appointment Ineligible for Result Recording (DEC-09)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-ALT-04.png)

![A4 Appointment Ineligible for Result Recording (DEC-09)](../Prototypes/F04/UC-002/UI-ALT-04.png)

### A5 Unauthorized Data Access
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-ALT-05.png)

![A5 Unauthorized Data Access](../Prototypes/F04/UC-002/UI-ALT-05.png)

### A6 Concurrent Modification Conflict
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-ALT-06.png)

![A6 Concurrent Modification Conflict](../Prototypes/F04/UC-002/UI-ALT-06.png)

### A7 Database Transaction Failure
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-ALT-07.png)

![A7 Database Transaction Failure](../Prototypes/F04/UC-002/UI-ALT-07.png)

### A8 Save or audit failure
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-ALT-08.png)

![A8 Save or audit failure](../Prototypes/F04/UC-002/UI-ALT-08.png)

### A9 User cancels result entry
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-ALT-09.png)

![A9 User cancels result entry](../Prototypes/F04/UC-002/UI-ALT-09.png)

### Basic flow Record placement or trial results
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-002/UI-BASIC-01.png)

![Basic flow Record placement or trial results](../Prototypes/F04/UC-002/UI-BASIC-01.png)

