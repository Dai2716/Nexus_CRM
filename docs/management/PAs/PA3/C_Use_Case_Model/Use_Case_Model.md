# Use-Case Model — Nexus CRM
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

## 1. Purpose and scope
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This model describes the user-visible use cases for Nexus CRM across the nine feature groups in the PA2 Vision baseline: F01 Authentication & Account Management, F02 Team & Assignment Management, F03 Lead Management, F04 Admission Pipeline Management, F05 Course Management, F06 Activity & Task Management, F07 Student & Enrollment Management, F08 Admissions Dashboard & Reporting, and F09 AI Email Draft Assistant.

The use cases below consolidate the PA2 baseline, the supplied model drafts, and decisions recorded for PA3. Public self-registration is retained as a PA3 scope change, superseding the PA2 account-creation baseline. Traceability is synchronized to the current PA3 Vision and active Part D set. Every active use case has a numbered functional requirement in the Vision and a corresponding row in the crosswalk below.

The model uses feature-prefixed identifiers (`F01/UC-001`, etc.) so IDs remain unique across feature folders. Each active model use case must have one corresponding specification in Part D. Substeps such as validating a form, detecting a duplicate, writing an audit event, and showing a confirmation remain steps or system behavior inside a use case unless the team establishes them as separate actor goals.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Actor ID | Actor | Goal / interaction | Parent actor |
|---|---|---|---|
| ACT-00 | Staff User (Abstract) | Authenticated employee base actor with profile access and common CRM workspace session permissions. | N/A |
| ACT-01 | Counselor | Work on assigned leads, record interactions, manage follow-up work, advise prospective students, and review personal results. | Staff User |
| ACT-02 | Manager | Manage staff and counseling teams, assign work, oversee admissions within the authorized management scope, and review team results. | Staff User |
| ACT-03 | AI email service | Receive the permitted, minimized context for an email-draft request and return a subject and body. Used only for F09 if the external service remains in the approved product design. | N/A |
| ACT-04 | Guest | Create an account through public self-registration and select an initial Manager or Counselor role. | N/A |
| ACT-05 | System Admin | Assign or reassign leads across teams within the organization under F03/UC-008. | N/A |

Audit logging is an internal system responsibility. It records events within the relevant use-case flow and is not modeled as an actor.

### Actors intentionally not modeled
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Guest participates only in F01/UC-001 Public Self-Register. PA3 Vision FR-018 records public registration with the registrant selecting an initial Manager or Counselor role; this supersedes the PA2 baseline.
- System Admin is not a general CRM role in the PA3 model, but F03/UC-008 explicitly names System Admin as an actor for organization-wide lead assignment. This exception is preserved in the Vision and FR-013 traceability.
- File parsers and databases are internal implementation components, not actors. The AI service is external only when the application calls an external provider.

## 3. Use-case inventory
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Use-case ID | Use case | Actor(s) | Related feature | Workflow / priority |
|---|---|---|---|---|
| F01/UC-001 | Register Account | Guest | F01 | Account registration / High |
| F01/UC-002 | Log In | Manager, Counselor | F01 | Authentication / High |
| F01/UC-003 | Log Out | Manager, Counselor | F01 | Authentication / High |
| F01/UC-004 | Update Personal Profile | Manager, Counselor | F01 | Account maintenance / Medium |
| F01/UC-005 | Edit Staff Account | Manager | F01 | Staff administration / High |
| F02/UC-001 | Manage Counseling Teams | Manager | F02 | Team administration / High |
| F02/UC-004 | View Workload | Manager, Counselor | F02, F03, F06 | Workload review / Medium |
| F03/UC-001 | Create Lead | Manager, Counselor | F03 | Lead intake / High |
| F03/UC-002 | View Lead List | Manager, Counselor | F03 | Lead review / High |
| F03/UC-003 | View Lead Detail | Manager, Counselor | F03 | Lead review / High |
| F03/UC-004 | Edit Lead | Manager, Counselor | F03 | Lead maintenance / High |
| F03/UC-006 | Archive Lead | Manager | F03 | Lead lifecycle / Medium |
| F03/UC-007 | Quick Search Lead | Manager, Counselor | F03 | Lead retrieval / High |
| F03/UC-008 | Assign and Reassign Leads | Manager, System Admin | F03, F02, F06 | Lead ownership / High |
| F04/UC-001 | Pipeline Stage Transitions | Counselor, Manager | F04 | Pipeline progress / High |
| F04/UC-002 | Record Placement / Trial Results | Counselor, Manager | F04, F06 | Assessment results / High |
| F04/UC-003 | View Pipeline History | Counselor, Manager | F04 | Pipeline review / Medium |
| F05/UC-001 | Course Catalog Management | Manager | F05 | Course administration / High |
| F05/UC-002 | Intake Management | Manager | F05 | Intake administration / High |
| F05/UC-003 | Search Courses and Check Seat Capacity | Counselor, Manager | F05 | Course consultation / High |
| F05/UC-004 | Generate Rule-Based Course Suggestions | Counselor, Manager | F05 | Course consultation / Medium |
| F06/UC-001 | Record Lead Interaction | Counselor, Manager | F06 | Consultation history / High |
| F06/UC-002 | Manage Follow-up Tasks | Counselor, Manager | F06 | Follow-up / High |
| F06/UC-003 | Schedule Placement / Trial Appointment | Counselor, Manager | F04, F06, F07 | Admissions appointment / High |
| F07/UC-001 | Convert Lead to Student and Link Guardian | Counselor, Manager | F07 | Student onboarding / High |
| F07/UC-002 | Enroll in Class Intake and Check Capacity | Counselor, Manager | F05, F07 | Enrollment / High |
| F07/UC-003 | Cancel Class Registration | Manager | F07 | Enrollment maintenance / Medium |
| F08/UC-001 | View Admissions Dashboard and Reports | Counselor, Manager | F08 | Performance review / Medium |
| F09/UC-002 | Generate AI Email Draft | Counselor, Manager; AI email service (supporting) | F09 | Communication / Medium |

**Scope note:** The F03 inventory follows the active F03 specifications in Part D. Lead assignment and reassignment are owned by F03/UC-008, with F02 providing team membership and scope rules. Pipeline stage transitions are owned only by F04/UC-001; the duplicate F03/UC-005 draft has been retired and archived. Lead archiving is included as F03/UC-006, consistent with FR-012. The active F03 use cases cover manual Lead intake: a Counselor-created Lead is owned by its creator, while a Manager-created Lead is assigned to an active Counselor on the Manager's team during creation under F03/UC-001. Later handovers follow F03/UC-008. CSV/XLSX import is excluded from the product scope.

## 4. Use-case diagrams
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The diagrams model actor participation, use cases, and standard UML relationships (`<<include>>`, `<<extend>>`, and actor generalization):
- **Actor Generalization (`--|>`):** `Manager` and `Counselor` generalize from an abstract `Staff User` base actor to inherit common authentication and profile maintenance operations, while retaining distinct role-scoped authorizations.
- **Include (`<<include>>`):** Represents mandatory functional inclusion where a base use case unconditionally relies on another sub-flow to complete its transaction (e.g., `F04/UC-002` includes `F04/UC-001` to transition pipeline stages upon recording placement/trial results; `F07/UC-002` includes `F07/UC-001` to ensure lead conversion prior to class enrollment).
- **Extend (`<<extend>>`):** Represents optional or conditional workflow branch points (e.g., from `F03/UC-003` Lead Detail, authorized actors conditionally trigger `F03/UC-004` Edit, `F03/UC-006` Archive, or `F03/UC-008` Reassign; `F03/UC-007` Quick Search and `F03/UC-003` Lead Detail extend `F03/UC-002` Lead List; `F05/UC-004` course recommendations extend `F05/UC-003` course searching; `F06/UC-002` tasks and `F06/UC-003` appointments extend `F06/UC-001` consultation interactions; `F07/UC-003` cancellation extends `F07/UC-002` enrollment).
- Internal technical checks (field validation, duplicate detection, and transactional audit logging) remain system steps within their respective use cases rather than standalone use cases.

### 4.1 F01 — Authentication and Account Management
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Guest[Guest]
    Staff["Staff User (Abstract)"]
    Manager[Manager]
    Counselor[Counselor]

    Register([F01/UC-001 Register Account])
    Login([F01/UC-002 Log In])
    Logout([F01/UC-003 Log Out])
    Profile([F01/UC-004 Update Personal Profile])
    EditStaff([F01/UC-005 Edit Staff Account])

    Manager --|> Staff
    Counselor --|> Staff

    Guest --- Register
    Staff --- Login
    Staff --- Logout
    Staff --- Profile
    Manager --- EditStaff
```

### 4.2 F02 — Team and Assignment Management
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    Teams([F02/UC-001 Manage Counseling Teams])
    Workload([F02/UC-004 View Workload])
    Manager --- Teams
    Manager --- Workload
    Counselor --- Workload
```

### 4.3 F03 — Lead Management
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    SystemAdmin[System Admin]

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
    SystemAdmin --- Assign

    Detail -.->|"<<extend>>"| List
    QuickSearch -.->|"<<extend>>"| List
    Edit -.->|"<<extend>>"| Detail
    Archive -.->|"<<extend>>"| Detail
    Assign -.->|"<<extend>>"| Detail
```

### 4.4 F04 and F05 — Pipeline, Courses, and Intakes
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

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
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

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
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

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
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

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

## 5. Functional-requirement coverage
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The table mirrors the PA3 Vision traceability table and maps every numbered requirement documented there (FR-001–FR-038) to the corresponding active use case(s).

| Vision requirement | Use-case ID(s) | Coverage note |
|---|---|---|
| FR-001 | F03/UC-001 | Form-based creation with valid contact and source; Counselor becomes owner, Manager selects an active Counselor on the Manager's team during creation. |
| FR-002 | F03/UC-001, F03/UC-004 | Duplicate prevention using normalized contacts, including archived candidates. |
| FR-003 | F03/UC-001, F03/UC-004 | Privacy-safe duplicate warnings. |
| FR-004 | F03/UC-001–F03/UC-004, F03/UC-006–F03/UC-008, F04/UC-001 | Shared server-side role and scope enforcement. |
| FR-005 | F03/UC-002 | Active, paginated lead list with masked contacts. |
| FR-006 | F03/UC-002 | Combined, scope-preserving list filters. |
| FR-007 | F03/UC-007 | Quick search across accessible active leads. |
| FR-008 | F03/UC-003 | Authorized lead detail access. |
| FR-009 | F03/UC-004 | Lead edits with protected fields. |
| FR-010 | F04/UC-001 | Pipeline transition rules and Lost reasons. |
| FR-011 | F03/UC-001, F04/UC-001 | Initial stage and immutable stage history. |
| FR-012 | F03/UC-006 | Soft-archive eligible leads and retain them for duplicate checks. |
| FR-013 | F03/UC-008 | Single and bulk assignment/reassignment with scope and concurrency checks. |
| FR-014 | F03/UC-008 | Ownership handover history. |
| FR-015 | F03/UC-008 | Workload, open-work transfer, and post-commit notification. |
| FR-016 | F03/UC-001, F03/UC-004, F03/UC-006, F03/UC-008, F04/UC-001 | Transactional mutation audit. |
| FR-017 | F03/UC-001–F03/UC-004, F03/UC-006–F03/UC-008, F04/UC-001 | Safe validation, authorization, not-found, conflict, and operational errors. |
| FR-018 | F01/UC-001 | Public registration with registrant-selected role and immediate activation. |
| FR-019 | F09/UC-002 | Transient AI email draft; no saved history or later retrieval. |
| FR-020 | F01/UC-002 | Login, account status, scoped session, and lockout. |
| FR-021 | F01/UC-003 | End current session and redirect to Login. |
| FR-022 | F01/UC-004 | Self-managed profile updates; role is protected. |
| FR-023 | F01/UC-005 | Manager edits Counselor role/access, team membership, and status within scope. |
| FR-024 | F02/UC-001 | Team create/edit/disband; atomic disband with pre-processing snapshot and preserved history. |
| FR-025 | F02/UC-004 | Manager team workload and Counselor personal workload/snapshot. |
| FR-026 | F04/UC-002 | Record placement/trial results linked to lead and appointment. |
| FR-027 | F04/UC-003 | Read-only chronological pipeline history. |
| FR-028 | F05/UC-001 | Manager-maintained course catalog; Counselor read-only. |
| FR-029 | F05/UC-002 | Intake schedule and capacity management. |
| FR-030 | F05/UC-003 | Search courses and check live intake capacity. |
| FR-031 | F05/UC-004 | Explainable rule-based course suggestions. |
| FR-032 | F06/UC-001 | Record interaction and view lead timeline. |
| FR-033 | F06/UC-002 | Follow-up task creation, update, completion, and overdue handling. |
| FR-034 | F06/UC-003 | Schedule placement/trial appointments with conflict checks. |
| FR-035 | F07/UC-001 | Convert eligible lead to student and link guardian. |
| FR-036 | F07/UC-002 | Atomic intake registration, capacity allocation, and Enrolled transition. |
| FR-037 | F07/UC-003 | Manager cancels active registration with reason and releases seat. |
| FR-038 | F08/UC-001 | Role-scoped read-only admissions and class reports. |

## 6. Relationship notes and business rules
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Authorization:** Authenticated use cases are subject to the permissions and data scope in their specifications. F03/UC-008 permits organization-wide assignment by System Admin; other authenticated flows follow their Manager/Counselor rules. F01/UC-001 is the public Guest registration flow.
- **Lead intake:** Lead creation includes validation and duplicate checks as system steps. It must not reveal another Lead's protected details when warning about a possible duplicate. A Counselor-created Lead is owned by its creator. A Manager-created Lead is assigned to an active Counselor on the Manager's team during creation under F03/UC-001. CSV/XLSX import is excluded from the product scope.
- **Assignment:** Assignment and reassignment are owned by F03/UC-008. Managers may assign within their team; System Admins may assign organization-wide. Team state remains in F02; reassignment transfers open tasks and future appointments, preserves completed work/history, and limits the former Counselor to read-only Lead access.
- **Pipeline:** F04/UC-001 is the single use case for stage transitions; F04/UC-002 records placement/trial results; F04/UC-003 displays transition history. The Vision baseline defines six fixed stages: New, Contacted, Consulting, Trial, Enrolled, and Lost. A Lost transition requires a reason. Updating a stage records the actor, time, and relevant reason/history.
- **Appointments and tasks:** F06/UC-002 defines overdue-task handling and rescheduling; F06/UC-003 defines placement/trial appointment scheduling and conflict handling. F07/UC-003 defines class-registration cancellation. Completing an appointment alone does not enroll a lead.
- **Enrollment:** Lead conversion and intake registration must respect approved eligibility, duplicate-prevention, and capacity rules. The active Part D also defines Manager cancellation of a class registration; the model does not add a separate student/guardian maintenance or enrollment-history use case. Enrollment is not a payment transaction.
- **AI drafts:** F09/UC-002 is available to authorized Counselors and Managers. The user reviews, edits, and copies the draft for manual sending; it is kept only for the current interaction. Provider failure must not block core CRM work. Backend/schema alignment with FR-019 remains a separate implementation task.
- **UML relationships (include, extend, generalization):** Behavioral dependencies and structural relationships are explicitly modeled across the diagrams using standard UML stereotypes:
  - `<<include>>`: Mandatory functional inclusion where a use case unconditionally depends on another (e.g., `F04/UC-002` includes `F04/UC-001` stage transitions upon recording trial results; `F07/UC-002` includes `F07/UC-001` lead conversion prior to intake enrollment).
  - `<<extend>>`: Optional or conditional extension points (e.g., from `F03/UC-003` Lead Detail, authorized actors conditionally trigger `F03/UC-004` Edit, `F03/UC-006` Archive, or `F03/UC-008` Reassign; `F03/UC-007` Quick Search and `F03/UC-003` Detail extend `F03/UC-002` Lead List; `F05/UC-004` course recommendations extend `F05/UC-003` course searching; `F06/UC-002` tasks and `F06/UC-003` appointments extend `F06/UC-001` interaction logging; `F07/UC-003` registration cancellation extends `F07/UC-002` enrollment).
  - Generalization: Modeled in F01, where `Manager` and `Counselor` generalize from the abstract `Staff User` base actor to inherit login, logout, and profile management capabilities while preserving their differentiated business permissions. Internal technical steps (field validation, duplicate checks, audit logging) remain system steps within their respective use cases.

## 7. Open decisions and consistency checks
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| ID | Decision / check | Current treatment in this draft | Required action |
|---|---|---|---|
| OI-01 | Public self-registration | Resolved for PA3 and mapped to Vision FR-018 and F01/UC-001. | No further Part C change; retain alignment with FR-018. |
| OI-02 | System Admin role and cross-team authority | System Admin is not a general CRM role; F03/UC-008 grants this actor organization-wide assignment scope. | Preserve this F03-specific actor and permission in the Vision and traceability; other workflows remain Manager/Counselor. |
| OI-03 | Lead archive / soft-delete | Included in F03/UC-006 and mapped to Vision FR-012. | No further Part C change. |
| OI-04 | Cancel enrollment / release seat | Mapped to Vision FR-037 and F07/UC-003. | Resolved. |
| OI-05 | Vision coverage outside FR-001–FR-019 | Additional FR-020–FR-038 cover active Part D use cases in F01, F02, and F04–F08; F09 is covered by FR-019. | Resolved; every active Part D use case is mapped. |
| OI-06 | Part D specifications and IDs | The inventory and diagrams match the active Part D IDs; F03/UC-008 has one canonical English specification. | No further Part C change. |

Before submission, check subsequent corrections against the confirmed review record, confirm every inventory item appears in exactly one diagram and has a Part D specification, verify each relationship, and check that file links and PNG evidence resolve.

## 8. References
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- [PA3 Vision Document](../B_Vision/Vision_Document.md) — source of functional requirements and traceability; review by Tran Ngoc Truc Ly was confirmed for 2026-11-06 and 2026-11-07; see Review_Record.md.
- [PA2 Vision Document](../../PA2/02-Vision-Document.md) — baseline for F01–F09, actors, product scope, and business workflows.
- PA3-2026 assignment handout — Mermaid diagrams, use-case coverage, and submission requirements (course-provided PDF; not assumed to be part of the project repository).
- Part D use-case specifications under `../D_Use_Case_Specifications/` — each model use case must have a matching specification and prototype evidence.
