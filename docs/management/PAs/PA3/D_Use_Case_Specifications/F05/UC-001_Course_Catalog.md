# Use-Case Specification: UC-001 — Course Catalog Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F05 — Course Catalog & Intake Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Manager (`ACT-02`) |
| Supporting actors | Admissions Counselor (`ACT-01`) |
| Related functional requirements | FR-028 — Course catalog management |

## 1. Brief Description
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case allows Admissions Managers to configure and maintain the institution's official course catalog, including course programs, curriculum specifications, learning levels, and base tuition rates. Admissions Counselors hold read-only visibility over catalog definitions. Operational course search, multi-criteria filtering, and live seat capacity verification for prospective students are strictly delegated to **UC-003 – Search Courses & Check Seat Capacity**.

## 2. Actors
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:**
  - **Admissions Manager (`ACT-02`):** Defines new courses, updates syllabus descriptions, configures base tuition fees, and deactivates/hides obsolete courses across the organization (`A` scope per `DEC-02`).
- **Supporting actors:**
  - **Admissions Counselor (`ACT-01`):** Browses course catalog definitions in read-only mode to understand curriculum pathways.

**Actor relationships:** Manager and Counselor are separate roles with explicit permissions and no generalization between them.

## 3. Preconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The Admissions Manager has successfully authenticated into Nexus CRM (F01).
2. The actor holds the Admissions Manager role (`ACT-02`) with catalog administration authority.
3. The catalog database service is online and accessible.

## 4. Trigger
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

An Admissions Manager navigates to the **Course Catalog Management** module to introduce a new course offering, update syllabus details, or adjust base tuition rates.

## 5. Basic Flow
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Step | Actor | System |
|---|---|---|
| 1 | Opens the Course Catalog Management console. | Retrieves and renders the master list of academic programs, showing course codes, names, levels, base tuition, and active/hidden statuses. |
| 2 | Clicks **Add Course** (or selects an existing course and clicks **Edit**). | Displays the standardized Course Definition Form. |
| 3 | Enters or updates course attributes: <br>• Course Code (unique identifier, e.g., `ENG-IELTS-65`) <br>• Course Title & Curriculum Description <br>• Learning Level / Target Proficiency (e.g., Intermediate, Advanced) <br>• Total Course Duration (weeks / instructional hours) <br>• Base Tuition Rate (VND, validated $\ge 0$) <br>• Lifecycle Visibility (`Active` or `Hidden`). | Validates data types, ensures course code uniqueness, and checks business constraint integrity. |
| 4 | Submits the form. | Atomically saves the course entity, triggers an audit event as an internal system audit event, refreshes the catalog index, and displays a success confirmation. |

## 6. Alternative Flows and Exceptions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### A1. Validation Failure (Invalid or Missing Data)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 3.
1. The system detects validation errors (e.g., negative base tuition, blank course title, or duplicate course code).
2. The system rejects the submission with a `400 Bad Request` or `422 Unprocessable Entity`.
3. The system highlights the offending fields with inline error messages.
4. The actor corrects the values and resubmits.

### A2. Unauthorized Catalog Modification Attempt
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 2.
1. An Admissions Counselor attempts to access course creation or editing endpoints.
2. Under `DEC-02` (`Create/edit/hide catalog/intakes: Counselor: Deny`), the system blocks the action with a `403 Forbidden` response.
3. The catalog remains unaltered in read-only view.

### A3. Redirection of Counselor Search to UC-003
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** When an Admissions Counselor accesses the catalog for lead consultation.
1. The system recognizes the user's operational need to find suitable classes and check seat availability for prospective students.
2. The interface directs the counselor to **UC-003 – Search Courses & Check Seat Capacity**, preserving UC-001 strictly for administrative course definition.

### A4. Deactivating / Hiding a Course with Active Intakes
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 3 (Changing status from `Active` to `Hidden`).
1. The manager marks a course as `Hidden`.
2. The system verifies whether ongoing or upcoming class intakes exist under this course.
3. The system issues a confirmation prompt: *"Hiding this course will prevent new lead recommendations (UC-004) and future intake creation (UC-002). Existing enrolled students are unaffected."*
4. The manager confirms, and the system sets `is_active = false`.

### A5. Concurrent catalog change
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If an existing course changed after the edit form opened, reject the stale update. Reload the latest version before retrying; do not overwrite another Manager's changes.

### A6. Catalog or audit save fails
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If persistence or the required audit write fails, roll back the course change. Preserve the form input and offer Retry. Do not show success until commit.

### A7. Manager cancels course editing
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Closing the form before submission discards unsent changes and returns to the catalog without mutation.

## 7. Postconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The new or modified course record is committed to the shared catalog.
- Course attributes (duration, level, base tuition) become available as master reference data for intake scheduling (UC-002) and rule-based suggestions (UC-004).
- An immutable audit record is logged by the system in the audit log.

### Minimal Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- Failed or invalid submissions do not corrupt existing course records.
- No course data is hard-deleted from the database.

## 8. Special Requirements
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Two-Role Authorization (`DEC-02`):** Catalog creation and editing are reserved exclusively for Admissions Managers (`ACT-02`). Counselors have read-only catalog access.
- **Strict Prohibition of Hard Deletion (`DEC-02`):** Hard deletion of courses is strictly prohibited (`Deny`). Courses can only be deactivated/hidden (`Hidden`), preserving historical referential integrity with past intakes and student transcripts.
- **Shared Catalog Scope:** The course catalog is shared application-wide across all teams and branches.
- **Audit Logging:** Every catalog mutation is logged with manager identity and modification timestamp as an internal system audit event.

## 9. Extension Points and Related Use Cases
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Extension Point | Related Use Case | Condition / Behavior |
|---|---|---|---|
| Authentication precondition | Before access | F01/UC-002 — Log In | Staff member must hold an active authenticated session.; authentication is a precondition, not a formal `include`. |
| Related use case | Class intake creation | F05 / UC-002 – Intake Management | Class intakes are scheduled under courses defined in this catalog. |
| Related use case | Counselor search | F05 / UC-003 – Search Courses & Check Seat Capacity | Counselors search course programs and check live seat availability. |
| Related use case | Automated suggestion | F05 / UC-004 – Generate Rule-Based Course Suggestions | Evaluates catalog parameters against student learning needs. |

## 10. UI Prototype Evidence
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 10.1 Prototype Evidence Artifact
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen Name | Flow Step(s) / Branch | Screenshot Path | Prototype Source |
|---|---|---|---|---|
| **UI-01** | Course Catalog Management & Program Details | Basic Flow Steps 1–4; Alternative Flows A1, A4 | `../Prototypes/F05/UC-001/UI-01_Course-Catalog-Management-And-Program-Details.png` | PNG render of Nexus CRM UI prototype |

![UI-01 — Course Catalog Management](../Prototypes/F05/UC-001/UI-01_Course-Catalog-Management-And-Program-Details.png)

### 10.2 Basic Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | Description | Expected UI Elements |
|---|---|---|
| Course Catalog Index | Administrative dashboard showing configured courses. | Course grid/table, course code, title, level badge, tuition, status toggle, Add Course button. |
| Course Modal / Editor | Form for creating or modifying course specifications. | Code field, title field, level dropdown, duration inputs, base tuition field, save button. |

### 10.3 Alternative Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Flow | Required UI Evidence |
|---|---|
| A1 – Validation Error State | Form with red boundary highlights on negative tuition or duplicate code. |
| A2 – Unauthorized Notice | Notification indicating counselors cannot modify catalog records. |
| A4 – Hide Course Confirmation Dialog | Warning dialog detailing the downstream impact of hiding an active course. |

## 11. Open Questions and Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 11.1 Approved Architectural Rules (DEC-02 & DEC-06)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Catalog Modification Operations (`DEC-02`):** Only `Create`, `Edit`, and `Hide` (deactivate) operations are supported. Hard delete is disabled application-wide.
2. **Tuition Architecture:** Base tuition is defined at the course catalog level. Class intakes inherit base tuition, with any specific schedule-based surcharges managed under intake configuration.
3. **Counselor Scope:** Counselors do not manage catalog programs; their interactions are confined to searching and advising via UC-003 and UC-004.

### 11.2 Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term | Definition |
|---|---|
| **Course Catalog** | Master repository of educational programs offered by the institution. |
| **Course Code** | Unique alphanumeric code identifying a specific academic curriculum. |
| **Base Tuition Rate** | Standard tuition fee configured for a course program. |
| **Hidden Course** | A course deactivated from public recommendation while retaining historical records. |
| **Learning Level** | Educational difficulty classification (e.g., Beginner, Intermediate, Advanced). |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### A1 Validation Failure (Invalid or Missing Data)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-001/UI-ALT-01.png)

![A1 Validation Failure (Invalid or Missing Data)](../Prototypes/F05/UC-001/UI-ALT-01.png)

### A2 Unauthorized Catalog Modification Attempt
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-001/UI-ALT-02.png)

![A2 Unauthorized Catalog Modification Attempt](../Prototypes/F05/UC-001/UI-ALT-02.png)

### A3 Redirection of Counselor Search to UC-003
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-001/UI-ALT-03.png)

![A3 Redirection of Counselor Search to UC-003](../Prototypes/F05/UC-001/UI-ALT-03.png)

### A4 Deactivating / Hiding a Course with Active Intakes
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-001/UI-ALT-04.png)

![A4 Deactivating / Hiding a Course with Active Intakes](../Prototypes/F05/UC-001/UI-ALT-04.png)

### A5 Concurrent catalog change
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-001/UI-ALT-05.png)

![A5 Concurrent catalog change](../Prototypes/F05/UC-001/UI-ALT-05.png)

### A6 Catalog or audit save fails
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-001/UI-ALT-06.png)

![A6 Catalog or audit save fails](../Prototypes/F05/UC-001/UI-ALT-06.png)

### A7 Manager cancels course editing
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-001/UI-ALT-07.png)

![A7 Manager cancels course editing](../Prototypes/F05/UC-001/UI-ALT-07.png)

### Basic flow Course definition form
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-001/UI-BASIC-01.png)

![Basic flow Course definition form](../Prototypes/F05/UC-001/UI-BASIC-01.png)

