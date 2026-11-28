# Use-Case Model — Nexus CRM (PA4 Update)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review record: PA4 update reviewed by Le Duy Tai and Tran Ngoc Truc Ly at Scrum Meeting 3 on 2026-11-28 (PA3 v1.0 was approved on 2026-11-07).

| Field | Value |
|---|---|
| Product / project | Nexus CRM |
| Group | Group 07 |
| Assignment | Project Assignment 4 (PA4 2026) |
| Version / date | 1.2 (PA4 update, builds on PA3 v1.0) / 2026-11-28 |
| Status | Final for PA4 / reviewed 2026-11-28 |
| Primary author | Phan Le Thanh Nhan (M1); PA3 baseline by Nguyen Quang Huy |
| Confirmed reviewers | Le Duy Tai and Tran Ngoc Truc Ly |

## 1. Purpose and scope
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

**PA4 delta (v1.2).** The model retains the PA3 Vision requirements (F01–F09, FR-001–FR-038) for traceability and records the PA4 role, scope and delivery changes. F06/UC-003 is implemented under FR-034/DEC-09 in feature 006 because that feature already covers the Lead Detail workflow and scheduling extension. Its identifier is separate from F03/UC-003 (View Lead Detail). The Sprint 4 implementation focus is F06 (Activity & Task Management) and F07 (Student & Enrollment Management); F06/UC-002 Manage Follow-up Tasks is implemented by M1 (see Spec Kit `src/specs/007-pa4-follow-up-tasks`). Section 8 lists every change against PA3.

This model establishes the official and complete Use-Case Model for Nexus CRM across the nine feature groups in the project baseline: F01 Authentication & Account Management, F02 Team & Assignment Management, F03 Lead Management, F04 Admission Pipeline Management, F05 Course Management, F06 Activity & Task Management, F07 Student & Enrollment Management, F08 Admissions Dashboard & Reporting, and F09 AI Email Draft Assistant.

This model carries forward the PA3 use cases and records their PA4 delivery status. The PA3 Vision remains unchanged. FR-018 is not delivered in PA4. PA4 assigns staff and team administration (FR-023/FR-024) to Administrator, matching the current authorization. The crosswalk maps FR-001–FR-038 to use cases. Part A includes the six specifications delivered in F06 and F07.

The model uses feature-prefixed identifiers (`F01/UC-001`, etc.) so IDs remain unique across feature folders. The F06 and F07 inventory entries link to their revised Part A specifications. Substeps such as validating a form, detecting a duplicate, writing an audit event, and showing a confirmation remain steps or system behavior inside a use case unless the team establishes them as separate actor goals.

## 2. Actors
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Actor ID | Actor | Goal / interaction | Parent actor |
|---|---|---|---|
| ACT-00 | Staff User (Abstract) | Authenticated employee base actor with profile access and common CRM workspace session permissions. | N/A |
| ACT-01 | Counselor | Work on assigned leads, record interactions, manage follow-up work, advise prospective students, and review personal results. | Staff User |
| ACT-02 | Manager | Assign work, oversee admissions within the authorized team scope, cancel class registrations, and review team results. | Staff User |
| ACT-03 | AI email service | Receive the permitted, minimized context for an email-draft request and return a subject and body. Used only for F09 if the external service remains in the approved product design. | N/A |
| ACT-04 | Guest | Guest can register and select an initial Manager or Counselor role under the PA3 Vision. PA4 does not implement public registration. | N/A |
| ACT-05 | Administrator | Administrator manages staff accounts, counseling teams, and audit records. Administrator does not manage leads, tasks, or enrollments. | Staff User |

Audit logging is an internal system responsibility. It records events within the relevant use-case flow and is not modeled as an actor.

### Actors intentionally not modeled
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- In the PA3 Vision baseline, Guest participates only in F01/UC-001 Public Self-Register. FR-018 remains part of that baseline; the flow is not implemented or delivered in PA4.
- File parsers and databases are internal implementation components, not actors. The AI service is external only when the application calls an external provider.

## 3. Use-case inventory
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Use-case ID | Use case | Actor(s) | Related feature | Workflow / priority | PA4 status |
|---|---|---|---|---|---|
| F01/UC-001 | Register Account | Guest | F01 | Account registration / High | PA3 Vision baseline; not implemented or delivered in PA4 |
| F01/UC-002 | Log In | Manager, Counselor, Administrator | F01 | Authentication / High | Baseline (PA2/PA3) |
| F01/UC-003 | Log Out | Manager, Counselor, Administrator | F01 | Authentication / High | Baseline (PA2/PA3) |
| F01/UC-004 | Update Personal Profile | Manager, Counselor, Administrator | F01 | Account maintenance / Medium | Baseline (PA2/PA3) |
| F01/UC-005 | Edit Staff Account | Administrator | F01 | Staff administration / High | PA3 Vision names Manager; PA4 actor delta confirmed 2026-11-28 |
| F02/UC-001 | Manage Counseling Teams | Administrator | F02 | Team administration / High | PA3 Vision names Manager; PA4 actor delta confirmed 2026-11-28 |
| F02/UC-004 | View Workload | Manager, Counselor | F02, F03, F06 | Workload review / Medium | Baseline (PA2/PA3) |
| F03/UC-001 | Create Lead | Manager, Counselor | F03 | Lead intake / High | Delivered (PA3) |
| F03/UC-002 | View Lead List | Manager, Counselor | F03 | Lead review / High | Delivered (PA3) |
| F03/UC-003 | View Lead Detail | Manager, Counselor | F03 | Lead review / High | Delivered (PA3) |
| F03/UC-004 | Edit Lead | Manager, Counselor | F03 | Lead maintenance / High | Delivered (PA3) |
| F03/UC-006 | Archive Lead | Manager | F03 | Lead lifecycle / Medium | Delivered (PA3) |
| F03/UC-007 | Quick Search Lead | Manager, Counselor | F03 | Lead retrieval / High | Delivered (PA3) |
| F03/UC-008 | Assign and Reassign Leads | Manager | F03, F02, F06 | Lead ownership / High | Delivered (PA3) |
| F04/UC-001 | Pipeline Stage Transitions | Counselor, Manager | F04 | Pipeline progress / High | Delivered (PA3) |
| F04/UC-002 | Record Placement / Trial Results | Counselor, Manager | F04, F06 | Assessment results / High | Planned (PA5) |
| F04/UC-003 | View Pipeline History | Counselor, Manager | F04 | Pipeline review / Medium | Delivered (PA3) |
| F05/UC-001 | Course Catalog Management | Manager | F05 | Course administration / High | Delivered (PA3) |
| F05/UC-002 | Intake Management | Manager | F05 | Intake administration / High | Delivered (PA3) |
| F05/UC-003 | Search Courses and Check Seat Capacity | Counselor, Manager | F05 | Course consultation / High | Delivered (PA3) |
| F05/UC-004 | Generate Rule-Based Course Suggestions | Counselor, Manager | F05 | Course consultation / Medium | Planned (PA5) |
| [F06/UC-001](../D_Use_Case_Specifications/F06/UC-001_Log_Lead_Interaction.md) | Record Lead Interaction | Counselor, Manager | F06 | Consultation history / High | Delivered (PA4) |
| [F06/UC-002](../D_Use_Case_Specifications/F06/UC-002_Manage_Follow_Up_Tasks.md) | Manage Follow-up Tasks | Counselor, Manager | F06 | Follow-up / High | Delivered (PA4) |
| [F06/UC-003](../D_Use_Case_Specifications/F06/UC-003_Schedule_Placement_and_Trial.md) | Schedule Placement / Trial Appointment | Counselor, Manager | F04, F06, F07 | Admissions appointment / High | Implemented; API acceptance verified (T052); scheduling and pre-submit cancellation passed; browser UI acceptance completed per team confirmation |
| [F07/UC-001](../D_Use_Case_Specifications/F07/UC-001_Convert_Lead_To_Student.md) | Convert Lead to Student and Link Guardian | Counselor, Manager | F07 | Student onboarding / High | Specification approved; conversion passed in the integrated F07 workflow |
| [F07/UC-002](../D_Use_Case_Specifications/F07/UC-002_Enroll_Class_Intake.md) | Enroll in Class Intake and Check Capacity | Counselor, Manager | F05, F07 | Enrollment / High | Delivered (PA4) |
| [F07/UC-003](../D_Use_Case_Specifications/F07/UC-003_Cancel_Class_Registration.md) | Cancel Class Registration | Manager | F07 | Enrollment maintenance / Medium | Delivered (PA4) |
| F08/UC-001 | View Admissions Dashboard and Reports | Counselor, Manager | F08 | Performance review / Medium | Planned (PA5) |
| F09/UC-002 | Generate AI Email Draft | Counselor, Manager; AI email service (supporting) | F09 | Communication / Medium | Planned (PA5) |

### 3.1 Inventory Scope and Boundary Notes
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The F03 inventory follows the active PA3 baseline. Lead assignment and reassignment are owned by F03/UC-008, with F02 providing team membership and scope rules. Pipeline stage transitions are owned only by F04/UC-001; the superseded duplicate F03/UC-005 specification has been retired and archived. Lead archiving is included as F03/UC-006, consistent with FR-012. The active F03 use cases cover manual Lead intake: a Counselor-created Lead is owned by its creator, while a Manager-created Lead is assigned to an active Counselor on the Manager's team during creation under F03/UC-001. Later handovers follow F03/UC-008. CSV/XLSX import is excluded from the product scope.

## 4. Use-case diagrams
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The diagrams model actor participation, use cases, and standard UML relationships (`<<include>>`, `<<extend>>`, and actor generalization):
- **Actor Generalization (arrows labeled `generalization`):** `Manager`, `Counselor` and `Administrator` generalize from an abstract `Staff User` base actor to inherit common authentication and profile maintenance operations, while retaining distinct role-scoped authorizations. The Mermaid flowchart uses labeled arrows to represent this UML relationship.
- **Include (`<<include>>`):** Represents mandatory functional inclusion where a base use case unconditionally relies on another sub-flow to complete its transaction (e.g., `F04/UC-002` includes `F04/UC-001` to transition pipeline stages upon recording placement/trial results; `F07/UC-002` includes `F07/UC-001` to ensure lead conversion prior to class enrollment).
- **Extend (`<<extend>>`):** Represents optional or conditional workflow branch points (e.g., from `F03/UC-003` Lead Detail, authorized actors conditionally trigger `F03/UC-004` Edit, `F03/UC-006` Archive, or `F03/UC-008` Reassign; `F03/UC-007` Quick Search and `F03/UC-003` Lead Detail extend `F03/UC-002` Lead List; `F05/UC-004` course recommendations extend `F05/UC-003` course searching; `F06/UC-002` tasks and `F06/UC-003` appointments extend `F06/UC-001` consultation interactions; `F07/UC-003` cancellation extends `F07/UC-002` enrollment).
- Internal technical checks (field validation, duplicate detection, and transactional audit logging) remain system steps within their respective use cases rather than standalone use cases.

### 4.1 F01 — Authentication and Account Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Guest[Guest]
    Staff["Staff User (Abstract)"]
    Manager[Manager]
    Counselor[Counselor]
    Admin[Administrator]

    Register([F01/UC-001 Register Account])
    Login([F01/UC-002 Log In])
    Logout([F01/UC-003 Log Out])
    Profile([F01/UC-004 Update Personal Profile])
    EditStaff([F01/UC-005 Edit Staff Account])

    Manager -->|generalization| Staff
    Counselor -->|generalization| Staff
    Admin -->|generalization| Staff

    Guest --- Register
    Staff --- Login
    Staff --- Logout
    Staff --- Profile
    Admin --- EditStaff
```

### 4.2 F02 — Team and Assignment Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Admin[Administrator]
    Manager[Manager]
    Counselor[Counselor]
    Teams([F02/UC-001 Manage Counseling Teams])
    Workload([F02/UC-004 View Workload])
    Admin --- Teams
    Manager --- Workload
    Counselor --- Workload
```

### 4.3 F03 — Lead Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]

    Create([F03/UC-001 Create Lead])
    List([F03/UC-002 View Lead List])
    Detail([F03/UC-003 View Lead Detail])
    Edit([F03/UC-004 Edit Lead])
    Archive([F03/UC-006 Archive Lead])
    QuickSearch([F03/UC-007 Quick Search Lead])
    Assign([F03/UC-008 Assign and Reassign Leads])

    Counselor --- Create
    Counselor --- List
    Manager --- Create
    Manager --- List
    Manager --- Archive
    Manager --- QuickSearch
    Counselor --- QuickSearch
    Manager --- Assign
    Counselor --- Detail
    Manager --- Detail
    Counselor --- Edit
    Manager --- Edit

    Detail -.->|"<<extend>>"| List
    QuickSearch -.->|"<<extend>>"| List
    Edit -.->|"<<extend>>"| Detail
    Archive -.->|"<<extend>>"| Detail
    Assign -.->|"<<extend>>"| Detail
```

### 4.4 F04 and F05 — Pipeline, Courses, and Intakes
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    Stage([F04/UC-001 Pipeline Stage Transitions])
    TrialResult([F04/UC-002 Record Placement / Trial Results])
    PipelineHistory([F04/UC-003 View Pipeline History])
    Course([F05/UC-001 Course Catalog Management])
    Intake([F05/UC-002 Intake Management])
    Search([F05/UC-003 Search Courses and Check Seat Capacity])
    Suggestions([F05/UC-004 Generate Rule-Based Course Suggestions])

    Manager --- Stage
    Counselor --- Stage
    Manager --- TrialResult
    Counselor --- TrialResult
    Manager --- Course
    Manager --- Intake
    Manager --- Search
    Counselor --- Search

    TrialResult -.->|"<<include>>"| Stage
    PipelineHistory -.->|"<<extend>>"| Stage
    Suggestions -.->|"<<extend>>"| Search
```

### 4.5 F06 — Activity and Task Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    Interaction([F06/UC-001 Record Lead Interaction])
    Tasks([F06/UC-002 Manage Follow-up Tasks])
    Appointment([F06/UC-003 Schedule or Update Placement / Trial Appointment])

    Manager --- Interaction
    Counselor --- Interaction
    Manager --- Tasks
    Counselor --- Tasks

    Tasks -.->|"<<extend>>"| Interaction
    Appointment -.->|"<<extend>>"| Interaction
```

### 4.6 F07 — Student and Enrollment Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    Convert([F07/UC-001 Convert Lead to Student and Link Guardian])
    Enroll([F07/UC-002 Enroll in Class Intake and Check Capacity])
    Cancel([F07/UC-003 Cancel Class Registration])

    Manager --- Convert
    Counselor --- Convert
    Manager --- Enroll
    Counselor --- Enroll
    Manager --- Cancel

    Enroll -.->|"<<include>>"| Convert
    Cancel -.->|"<<extend>>"| Enroll
```

### 4.7 F08 and F09 — Reporting and AI Email Drafts
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    AI[External AI email service]
    Reports([F08/UC-001 View Admissions Dashboard and Reports])
    Draft([F09/UC-002 Generate AI Email Draft])

    Manager --- Reports
    Counselor --- Reports
    Counselor --- Draft
    Manager --- Draft
    Draft --- AI
```

### 4.8 PA4 Workflow — F06 Activity and Task Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These workflow views complement 4.5. They show the operational lifecycle of interacting with prospective students, scheduling appointments, and managing follow-up actions.

```mermaid
flowchart TD
    Counselor(["Counselor (ACT-01)"])
    Manager(["Manager (ACT-02)"])

    subgraph F06["Feature F06: Activity & Task Management"]
        UC001["UC-001: Log Interaction & View Timeline"]
        UC002["UC-002: Manage Follow-up Tasks"]
        UC003["UC-003: Schedule Placement / Trial"]
        OverdueCheck{"Deadline < Now and Status == 'todo'?"}
        Alert["Flag Overdue (Red Banner)"]
        Reschedule["Reschedule Deadline"]
        CompleteTask["Mark as Done with Outcome"]
    end

    Counselor --> UC001
    Counselor --> UC002
    Counselor --> UC003
    Manager --> UC001
    Manager --> UC002
    Manager --> UC003

    UC002 --> OverdueCheck
    OverdueCheck -- Yes --> Alert
    Alert --> Reschedule
    Alert --> CompleteTask
    OverdueCheck -- No --> CompleteTask
    UC001 -.->|Appends to| Timeline[("Lead Activity Timeline")]
    UC003 -.->|may create reminder| UC002
```

### 4.9 PA4 Workflow — F07 Student and Enrollment Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These workflow views complement 4.6. They show the transition from prospective inquiry to confirmed class placement.

```mermaid
flowchart TD
    Counselor(["Counselor (ACT-01)"])
    Manager(["Manager (ACT-02)"])

    subgraph F07["Feature F07: Student & Enrollment Management"]
        UC001["UC-001: Convert Lead to Student & Link Guardian"]
        UC002["UC-002: Enroll in Class Intake"]
        UC003["UC-003: Cancel Class Registration (Manager only)"]
        CapacityCheck{"Seat Capacity Available?"}
        LockSeat["Atomically Allocate Seat & Move Lead to Enrolled"]
        RejectHold["Reject Enrollment (Intake Full)"]
        ReleaseSeat["Release Seat Count & Mark Registration Cancelled"]
    end

    Counselor --> UC001
    Counselor --> UC002
    Manager --> UC001
    Manager --> UC002
    Manager --> UC003

    UC002 -.->|include| UC001
    UC002 --> CapacityCheck
    CapacityCheck -- Yes --> LockSeat
    CapacityCheck -- No --> RejectHold
    UC003 --> ReleaseSeat
```

## 5. Functional-requirement coverage
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The table mirrors the PA3 Vision traceability table and maps every numbered requirement documented there (FR-001–FR-038) to the corresponding active use case(s).

| Vision requirement | Use-case ID(s) | Coverage note | PA4 status |
|---|---|---|---|
| FR-001 | F03/UC-001 | Form-based creation with valid contact and source; Counselor becomes owner, Manager selects an active Counselor on the Manager's team during creation. | Delivered (PA3) |
| FR-002 | F03/UC-001, F03/UC-004 | Duplicate prevention using normalized contacts, including archived candidates. | Delivered (PA3) |
| FR-003 | F03/UC-001, F03/UC-004 | Privacy-safe duplicate warnings. | Delivered (PA3) |
| FR-004 | F03/UC-001–F03/UC-004, F03/UC-006–F03/UC-008, F04/UC-001 | Shared server-side role and scope enforcement. | Delivered (PA3) |
| FR-005 | F03/UC-002 | Active, paginated lead list with masked contacts. | Delivered (PA3) |
| FR-006 | F03/UC-002 | Combined, scope-preserving list filters. | Delivered (PA3) |
| FR-007 | F03/UC-007 | Quick search across accessible active leads. | Delivered (PA3) |
| FR-008 | F03/UC-003 | Authorized lead detail access. | Delivered (PA3) |
| FR-009 | F03/UC-004 | Lead edits with protected fields. | Delivered (PA3) |
| FR-010 | F04/UC-001 | Pipeline transition rules and Lost reasons. | Delivered (PA3) |
| FR-011 | F03/UC-001, F04/UC-001 | Initial stage and immutable stage history. | Delivered (PA3) |
| FR-012 | F03/UC-006 | Soft-archive eligible leads and retain them for duplicate checks. | Delivered (PA3) |
| FR-013 | F03/UC-008 | Single and bulk assignment/reassignment with scope and concurrency checks. | Delivered (PA3) |
| FR-014 | F03/UC-008 | Ownership handover history. | Delivered (PA3) |
| FR-015 | F03/UC-008 | Workload, open-work transfer, and post-commit notification. | Delivered (PA3) |
| FR-016 | F03/UC-001, F03/UC-004, F03/UC-006, F03/UC-008, F04/UC-001 | Transactional mutation audit. | Delivered (PA3) |
| FR-017 | F03/UC-001–F03/UC-004, F03/UC-006–F03/UC-008, F04/UC-001 | Safe validation, authorization, not-found, conflict, and operational errors. | Delivered (PA3) |
| FR-018 | F01/UC-001 | Public registration with registrant-selected role and immediate activation. | PA3 Vision baseline; not implemented or delivered in PA4 (PA4 delta confirmed 2026-11-28) |
| FR-019 | F09/UC-002 | Transient AI email draft; no saved history or later retrieval. | Planned (PA5) |
| FR-020 | F01/UC-002 | Login, account status, scoped session, and lockout. | Baseline (PA2/PA3) |
| FR-021 | F01/UC-003 | End current session and redirect to Login. | Baseline (PA2/PA3) |
| FR-022 | F01/UC-004 | Self-managed profile updates; role is protected. | Baseline (PA2/PA3) |
| FR-023 | F01/UC-005 | PA3 Vision: Manager edits Counselor role/access, team membership, and status within scope. | PA4 implementation uses Administrator; actor delta confirmed 2026-11-28 (see Sections 6 and 8) |
| FR-024 | F02/UC-001 | PA3 Vision assigns team create/edit/disband to Manager; includes atomic disband with pre-processing snapshot and preserved history. | Partially implemented. Administrator can create, rename and delete team records. The FR-024 disband workflow remains unimplemented. |
| FR-025 | F02/UC-004 | Manager team workload and Counselor personal workload/snapshot. | Baseline (PA2/PA3) |
| FR-026 | F04/UC-002 | Record placement/trial results linked to lead and appointment. | Planned (PA5) |
| FR-027 | F04/UC-003 | Read-only chronological pipeline history. | Delivered (PA3) |
| FR-028 | F05/UC-001 | Manager-maintained course catalog; Counselor read-only. | Delivered (PA3) |
| FR-029 | F05/UC-002 | Intake schedule and capacity management. | Delivered (PA3) |
| FR-030 | F05/UC-003 | Search courses and check live intake capacity. | Delivered (PA3) |
| FR-031 | F05/UC-004 | Explainable rule-based course suggestions. | Planned (PA5) |
| FR-032 | F06/UC-001 | Record interaction and view lead timeline. | Delivered (PA4) |
| FR-033 | F06/UC-002 | Follow-up task creation, update, completion, and overdue handling. | Delivered (PA4) |
| FR-034 | F06/UC-003 | Schedule placement/trial appointments with conflict checks. | Delivered (PA4) |
| FR-035 | F07/UC-001 | Convert eligible lead to student and link guardian. | Delivered (PA4) |
| FR-036 | F07/UC-002 | Atomic intake registration, capacity allocation, and Enrolled transition. | Delivered (PA4) |
| FR-037 | F07/UC-003 | Manager cancels active registration with reason and releases seat. | Delivered (PA4) |
| FR-038 | F08/UC-001 | Role-scoped read-only admissions and class reports. | Planned (PA5) |

## 6. Business Rules and Architecture Invariants
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Authorization:** Authenticated use cases are subject to the permissions and data scope in their specifications. F03/UC-008 allows all Managers to view unassigned leads organization-wide; assignment targets and reassignment remain within the Manager's team. Other authenticated flows follow their Manager/Counselor rules. F01/UC-001 is the public Guest registration flow in the PA3 Vision baseline and is not implemented or delivered in PA4.
- **Lead intake:** Lead creation includes validation and duplicate checks as system steps. It must not reveal another Lead's protected details when warning about a possible duplicate. A Counselor-created Lead is owned by its creator. A Manager-created Lead is assigned to an active Counselor on the Manager's team during creation under F03/UC-001. CSV/XLSX import is excluded from the product scope.
- **Assignment:** Assignment and reassignment are owned by F03/UC-008. All Managers may view unassigned leads organization-wide and assign them to an active Counselor on their own team; reassignment is limited to leads and Counselors within the Manager's team. Team state remains in F02; reassignment transfers open tasks and future appointments, preserves completed work/history, and limits the former Counselor to read-only Lead access.
- **Pipeline:** F04/UC-001 is the single use case for stage transitions; F04/UC-002 records placement/trial results; F04/UC-003 displays transition history. The Vision baseline defines six fixed stages: New, Contacted, Consulting, Trial, Enrolled, and Lost. A Lost transition requires a reason. Updating a stage records the actor, time, and relevant reason/history.
- **Appointments and tasks:** F06/UC-002 defines overdue-task handling and rescheduling; F06/UC-003 defines placement/trial appointment scheduling and conflict handling. F07/UC-003 defines class-registration cancellation. Completing an appointment alone does not enroll a lead.
- **Enrollment:** Lead conversion and intake registration must respect approved eligibility, duplicate-prevention, and capacity rules. The active Part A also defines Manager cancellation of a class registration; the model does not add a separate student/guardian maintenance or enrollment-history use case. Enrollment is not a payment transaction.
- **AI drafts:** F09/UC-002 is available to authorized Counselors and Managers. The user reviews, edits, and copies the draft for manual sending; it is kept only for the current interaction. Provider failure must not block core CRM work. Backend/schema alignment with FR-019 remains a separate implementation task.
- **UML relationships (include, extend, generalization):** Behavioral dependencies and structural relationships are explicitly modeled across the diagrams using standard UML stereotypes:
  - `<<include>>`: Mandatory functional inclusion where a use case unconditionally depends on another (e.g., `F04/UC-002` includes `F04/UC-001` stage transitions upon recording trial results; `F07/UC-002` includes `F07/UC-001` lead conversion prior to intake enrollment).
  - `<<extend>>`: Optional or conditional extension points (e.g., from `F03/UC-003` Lead Detail, authorized actors conditionally trigger `F03/UC-004` Edit, `F03/UC-006` Archive, or `F03/UC-008` Reassign; `F03/UC-007` Quick Search and `F03/UC-003` Detail extend `F03/UC-002` Lead List; `F05/UC-004` course recommendations extend `F05/UC-003` course searching; `F06/UC-002` tasks and `F06/UC-003` appointments extend `F06/UC-001` interaction logging; `F07/UC-003` registration cancellation extends `F07/UC-002` enrollment).
  - Generalization: Modeled in F01, where `Manager`, `Counselor` and `Administrator` generalize from the abstract `Staff User` base actor to inherit login, logout, and profile management capabilities while preserving their differentiated business permissions. Internal technical steps (field validation, duplicate checks, audit logging) remain system steps within their respective use cases.

### PA4 implementation invariants
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Overdue task definition (F06/UC-002, FR-033):** A task is Overdue if and only if its stored status is `todo` and `due_at < now()`. Tasks in any other status are never overdue. `Overdue` is a derived display value and never overwrites the stored lifecycle status.
- **Atomic capacity reservation (F07/UC-002 and F07/UC-003, FR-036/FR-037):** Enrollment and cancellation each run in one database transaction that locks the class intake row (`SELECT … FOR UPDATE`) before checking and changing the seat count, so an intake never exceeds its capacity and a cancelled seat is released exactly once.
- **Role model:** Counselor, Manager and Administrator all specialize the abstract Staff User (ACT-00); none is a sub-type of another. Counselor scope is owned records, Manager scope is the Manager's team, and the Administrator handles staff, teams and audit records only. Follow-up tasks (`/api/tasks`) are limited to Counselor and Manager.

## 7. Architectural Decisions and Implementation Traceability
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| ID | Architectural Decision | Scope & Resolution | Implementation Traceability |
|---|---|---|---|
| OI-01 | Public self-registration | Remains in the PA3 Vision baseline as FR-018 / F01/UC-001; Group 07 confirmed on 2026-11-28 that it is not delivered in PA4. | Preserve the PA3 baseline; record the PA4 delivery gap in `Changes.md` and this model. |
| OI-03 | Lead archive / soft-delete | Included in F03/UC-006 and mapped to Vision FR-012. | No further Part C change. |
| OI-04 | Cancel enrollment / release seat | Mapped to Vision FR-037 and F07/UC-003. | Resolved. |
| OI-05 | Vision coverage outside FR-001–FR-019 | Additional FR-020–FR-038 cover baseline use cases in F01, F02, and F04–F08; F09 is covered by FR-019. | Resolved in the requirements crosswalk. |
| OI-06 | Specification and model IDs | The inventory retains the baseline IDs; F03/UC-008 has one canonical English specification. | No further Part C change. |

The inventory links to each Part A specification. Le Duy Tai and Tran Ngoc Truc Ly completed the PA4 peer review.

## 8. Changes from PA3 (v1.0 to v1.2)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| # | Change | Reason |
|---|---|---|
| 1 | Added "PA4 status" column to the use-case inventory and the FR coverage table. | Show what is baseline, delivered, targeted in Sprint 4, or planned. |
| 2 | Added PA4 workflow diagrams for F06 and F07 (sections 4.8, 4.9). | Detail the Sprint 4 focus areas. |
| 3 | Fixed the F03 diagram: removed the System Admin actor and added the Detail/Edit actor links and `<<extend>>` relations described in section 4. | The Administrator does not take part in lead management, and the PA3 diagram contradicted its own legend. |
| 4 | Added PA4 implementation invariants (overdue definition, atomic capacity reservation). | Capture rules introduced by the F06/UC-002 and F07 work. |
| 5 | Added actor ACT-05 Administrator; changed the primary actor of F01/UC-005 and F02/UC-001 from Manager to Administrator (v1.2). | Group 07 confirmed this PA4 actor assignment on 2026-11-28 to match the `admin` authorization in code. PA3 Vision FR-023/FR-024 remain unchanged and name Manager; see `Changes.md`. |
| 6 | Recorded F01/UC-001 Public Self-Register (FR-018) as not implemented or delivered in PA4 (v1.2). | Group 07 confirmed this PA4 status on 2026-11-28. FR-018 remains in the PA3 Vision baseline. |
| 7 | Updated PA4 status using `main` as of 2026-11-28 (v1.2). | All six F06/F07 use cases are merged; backend integration 53/53 and the manual F06/F07 checks passed (Weekly Report, Integrated build verification). |
| 8 | No functional requirement or use case ID was added, removed, or renumbered. | PA4 scope does not change the Vision requirement list. |

## 9. References
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- PA3 Vision Document (historical reference outside the PA4 package) — source of functional requirements and traceability.
- PA2 Vision Document (historical reference outside the PA4 package) — baseline for F01–F09, actors, product scope, and business workflows.
- PA3-2026 assignment handout — Mermaid diagrams, use-case coverage, and submission requirements (course-provided PDF; not assumed to be part of the project repository).
- [PA4 Part A specification index](../D_Use_Case_Specifications/README.md) compares the six delivered use cases with their PA3 specifications.
