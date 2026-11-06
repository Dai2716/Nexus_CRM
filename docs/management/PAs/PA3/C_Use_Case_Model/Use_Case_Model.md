# Use-Case Model — Nexus CRM
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

## 1. Purpose and scope
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This model describes the user-visible use cases for Nexus CRM across the nine feature groups in the PA2 Vision baseline: F01 Authentication & Account Management, F02 Team & Assignment Management, F03 Lead Management, F04 Admission Pipeline Management, F05 Course Management, F06 Activity & Task Management, F07 Student & Enrollment Management, F08 Admissions Dashboard & Reporting, and F09 AI Email Draft Assistant.

The use cases below are a consolidated draft based on the PA2 Vision and the two supplied model drafts. The PA3 Vision Document is currently an unfilled template, so the feature-level traceability below is provisional. Do not treat it as proof of detailed functional-requirement coverage until the team completes the PA3 Vision, confirms open decisions in Section 7, and checks every use case against that approved document.

The model uses feature-prefixed identifiers (`F01/UC-001`, etc.) so IDs remain unique across feature folders. Each active model use case must have one corresponding specification in Part D. Substeps such as validating a form, detecting a duplicate, writing an audit event, and showing a confirmation remain steps or system behavior inside a use case unless the team establishes them as separate actor goals.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Actor ID | Actor | Goal / interaction | Parent actor |
|---|---|---|---|
| ACT-01 | Manager | Manage staff and counseling teams, assign work, oversee admissions within the authorized management scope, and review team results. | N/A |
| ACT-02 | Counselor | Work on assigned leads, record interactions, manage follow-up work, advise prospective students, and review personal results. | N/A |
| ACT-03 | AI email service | Receive the permitted, minimized context for an email-draft request and return a subject and body. Used only for F09 if the external service remains in the approved product design. | N/A |

### Actors intentionally not modeled
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- No Guest actor or public registration use case is included: the PA2 Vision says staff accounts are created or managed by Managers and excludes public self-registration.
- No System Admin actor is included: the PA2 Vision defines Manager and Counselor as the application roles. Add an Admin only if the team approves that role in the PA3 Vision and defines its authority.
- File parsers, databases, and audit logging are internal implementation components, not external actors. Model their behavior in relevant flows and requirements. The AI provider is an external actor only if the application calls an external AI service.

## 3. Use-case inventory
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Use-case ID | Use case | Primary actor(s) | Related feature | Workflow / priority |
|---|---|---|---|---|
| F01/UC-001 | Create Staff Account | Manager | F01 | Staff administration / High |
| F01/UC-002 | Log In | Manager, Counselor | F01 | Authentication / High |
| F01/UC-003 | Log Out | Manager, Counselor | F01 | Authentication / High |
| F01/UC-004 | Update Personal Profile | Manager, Counselor | F01 | Account maintenance / Medium |
| F01/UC-005 | Edit Staff Account | Manager | F01 | Staff administration / High |
| F02/UC-001 | Manage Counseling Teams | Manager | F02 | Team administration / High |
| F02/UC-002 | Assign Lead | Manager | F02, F03 | Lead ownership / High |
| F02/UC-003 | Reassign Lead | Manager | F02, F03, F06 | Ownership handover / High |
| F02/UC-004 | View Workload | Manager, Counselor | F02, F03, F06 | Workload review / Medium |
| F03/UC-001 | Create Lead | Manager, Counselor | F03 | Lead intake / High |
| F03/UC-002 | Import Leads | Manager, Counselor | F03 | Bulk intake / High |
| F03/UC-003 | View Lead List | Manager, Counselor | F03 | Lead review / High |
| F03/UC-004 | View Lead Detail | Manager, Counselor | F03 | Lead review / High |
| F03/UC-005 | Edit Lead | Manager, Counselor | F03 | Lead maintenance / High |
| F03/UC-006 | Search, Filter, and Classify Leads | Manager, Counselor | F03 | Lead retrieval / High |
| F04/UC-001 | View Admissions Pipeline | Manager, Counselor | F04 | Pipeline review / High |
| F04/UC-002 | Update Admission Stage | Manager, Counselor | F04 | Pipeline progress / High |
| F05/UC-001 | Manage Course Information | Manager | F05 | Course administration / High |
| F05/UC-002 | Manage Course Intakes and Capacity | Manager | F05 | Intake administration / High |
| F05/UC-003 | Search Courses and Check Availability | Counselor, Manager | F05 | Course consultation / High |
| F06/UC-001 | Record Lead Interaction | Counselor, Manager | F06 | Consultation history / High |
| F06/UC-002 | Manage Follow-up Tasks | Counselor, Manager | F06 | Follow-up / High |
| F06/UC-003 | Schedule or Update Placement / Trial Appointment | Counselor, Manager | F04, F06, F07 | Admissions appointment / High |
| F07/UC-001 | Convert Eligible Lead to Student | Counselor, Manager | F07 | Student onboarding / High |
| F07/UC-002 | Enroll Student in Course Intake | Counselor, Manager | F05, F07 | Enrollment / High |
| F07/UC-003 | Manage Student and Guardian Information | Counselor, Manager | F07 | Student records / Medium |
| F07/UC-004 | View Enrollment History | Counselor, Manager | F07 | Enrollment review / Medium |
| F08/UC-001 | View Admissions Dashboard and Reports | Counselor, Manager | F08 | Performance review / Medium |
| F09/UC-001 | Generate and Review AI Email Draft | Counselor, AI email service | F09 | Communication / Medium |

**Scope note:** This inventory consolidates the supplied F03 lead-management use cases into this full-product model. Assignment and reassignment are listed under F02 because the PA2 Vision places ownership management in Team & Assignment Management. Pipeline transitions are listed under F04. Archiving a lead and cancelling an enrollment are not included as independent use cases because their authorization and lifecycle rules need confirmation in the PA3 Vision first.

## 4. Use-case diagrams
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The diagrams show actor participation and use cases. They do not use `include` or `extend` for authentication, validation, duplicate checks, persistence, or audit logging: these are preconditions or system steps unless the approved requirements define them as independently initiated use cases. Managers and Counselors are shown as separate actors because the Vision defines different scopes; no actor generalization is assumed.

### 4.1 F01 — Authentication and Account Management
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    CreateStaff([F01/UC-001 Create Staff Account])
    Login([F01/UC-002 Log In])
    Logout([F01/UC-003 Log Out])
    Profile([F01/UC-004 Update Personal Profile])
    EditStaff([F01/UC-005 Edit Staff Account])
    Manager --- CreateStaff
    Manager --- Login
    Counselor --- Login
    Manager --- Logout
    Counselor --- Logout
    Manager --- Profile
    Counselor --- Profile
    Manager --- EditStaff
```

### 4.2 F02 — Team and Assignment Management
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    Teams([F02/UC-001 Manage Counseling Teams])
    Assign([F02/UC-002 Assign Lead])
    Reassign([F02/UC-003 Reassign Lead])
    Workload([F02/UC-004 View Workload])
    Manager --- Teams
    Manager --- Assign
    Manager --- Reassign
    Manager --- Workload
    Counselor --- Workload
```

### 4.3 F03 — Lead Management
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    Create([F03/UC-001 Create Lead])
    Import([F03/UC-002 Import Leads])
    List([F03/UC-003 View Lead List])
    Detail([F03/UC-004 View Lead Detail])
    Edit([F03/UC-005 Edit Lead])
    Search([F03/UC-006 Search, Filter, and Classify Leads])
    Manager --- Create
    Counselor --- Create
    Manager --- Import
    Counselor --- Import
    Manager --- List
    Counselor --- List
    Manager --- Detail
    Counselor --- Detail
    Manager --- Edit
    Counselor --- Edit
    Manager --- Search
    Counselor --- Search
```

### 4.4 F04 and F05 — Pipeline, Courses, and Intakes
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    Pipeline([F04/UC-001 View Admissions Pipeline])
    Stage([F04/UC-002 Update Admission Stage])
    Course([F05/UC-001 Manage Course Information])
    Intake([F05/UC-002 Manage Course Intakes and Capacity])
    Search([F05/UC-003 Search Courses and Check Availability])
    Manager --- Pipeline
    Counselor --- Pipeline
    Manager --- Stage
    Counselor --- Stage
    Manager --- Course
    Manager --- Intake
    Manager --- Search
    Counselor --- Search
```

### 4.5 F06 — Activity and Task Management
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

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
    Manager --- Appointment
    Counselor --- Appointment
```

### 4.6 F07 — Student and Enrollment Management
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    Convert([F07/UC-001 Convert Eligible Lead to Student])
    Enroll([F07/UC-002 Enroll Student in Course Intake])
    Student([F07/UC-003 Manage Student and Guardian Information])
    History([F07/UC-004 View Enrollment History])
    Manager --- Convert
    Counselor --- Convert
    Manager --- Enroll
    Counselor --- Enroll
    Manager --- Student
    Counselor --- Student
    Manager --- History
    Counselor --- History
```

### 4.7 F08 and F09 — Reporting and AI Email Drafts
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

```mermaid
flowchart LR
    Manager[Manager]
    Counselor[Counselor]
    AI[External AI email service]
    Reports([F08/UC-001 View Admissions Dashboard and Reports])
    Draft([F09/UC-001 Generate and Review AI Email Draft])
    Manager --- Reports
    Counselor --- Reports
    Counselor --- Draft
    Draft --- AI
```

## 5. Functional-requirement coverage
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The PA3 Vision template does not yet contain detailed FR identifiers. This table therefore records provisional feature-level coverage only; replace or supplement it with the approved FR IDs and acceptance criteria after Section B is completed.

| Vision feature | Use-case IDs | Diagram | Coverage status / next action |
|---|---|---|---|
| F01 — Authentication & Account Management | F01/UC-001–F01/UC-005 | 4.1 | Provisional. Resolve account creation versus the existing `Register` specification and align IDs/files. |
| F02 — Team & Assignment Management | F02/UC-001–F02/UC-004 | 4.2 | Provisional. Confirm team creation, disbandment, assignment scope, and workload rules against Vision. |
| F03 — Lead Management | F03/UC-001–F03/UC-006 | 4.3 | Provisional. Map manual entry, CSV/Excel import, duplicate handling, view/edit/search/filter/classification to detailed FRs. |
| F04 — Admission Pipeline Management | F04/UC-001–F04/UC-002 | 4.4 | Provisional. Map fixed stages, allowed transitions, history, and Lost Reason requirements. |
| F05 — Course Management | F05/UC-001–F05/UC-003 | 4.4 | Provisional. Map course/intake maintenance, capacity, search/filter, and rule-based suggestions. |
| F06 — Activity & Task Management | F06/UC-001–F06/UC-003 | 4.5 | Provisional. Map interactions, timelines, tasks, overdue handling, and appointment behavior. |
| F07 — Student & Enrollment Management | F07/UC-001–F07/UC-004 | 4.6 | Provisional. Map lead conversion, guardian links, registration, capacity, duplicate prevention, and history. |
| F08 — Admissions Dashboard & Reporting | F08/UC-001 | 4.7 | Provisional. Confirm metrics, time filters, and role-scoped report visibility. |
| F09 — AI Email Draft Assistant | F09/UC-001 | 4.7 | Provisional. Confirm permitted draft purposes, data context, provider interaction, and human review/manual sending. |

## 6. Relationship notes and business rules
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **Authorization:** Every use case is subject to Manager/Counselor permissions and data scope in the approved Vision. The model does not assume cross-team or organization-wide Admin access.
- **Lead intake:** Create and import flows include validation and duplicate checks as system steps. They must not reveal another lead's protected details when warning about a possible duplicate.
- **Assignment:** Initial assignment and reassignment are distinct user goals. Managers act only within their approved team scope. Reassignment effects on open tasks, appointments, and history must be specified in F02/F06 requirements.
- **Pipeline:** The Vision baseline defines six fixed stages: New, Contacted, Consulting, Trial, Enrolled, and Lost. A Lost transition requires a reason. Updating a stage records the actor, time, and relevant reason/history.
- **Appointments and tasks:** Scheduling is associated with the admissions journey; a completed appointment alone does not enroll a lead. Exact conflict, cancellation, and rescheduling rules must be confirmed in the specifications.
- **Enrollment:** Lead conversion and intake registration must respect approved eligibility, duplicate-prevention, and capacity rules. Enrollment is not a payment transaction.
- **AI drafts:** The Counselor reviews, edits, and copies the generated draft for manual sending. The system does not send emails automatically. Provider failure must not block core CRM work.
- **No unsupported UML relations:** A use-case relation is shown only when it represents a genuine behavioral dependency. Authentication is normally a precondition; logging, validation, duplicate checks, and capacity checks are normally internal steps unless the approved requirements establish independent use cases.

## 7. Open decisions and consistency checks
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| ID | Decision / check | Current treatment in this draft | Required action |
|---|---|---|---|
| OI-01 | Public self-registration | Excluded in favor of the PA2 Vision, which says Managers create staff accounts. | Rename or replace `F01/UC-001_Register.md` with the manager-created account use case, or formally revise the Vision. |
| OI-02 | System Admin role and cross-team authority | Excluded; only Manager and Counselor are modeled. | Add Admin only if approved in the PA3 Vision, with explicit scope and authorization requirements. |
| OI-03 | Lead archive / soft-delete | Not included as an independent use case. | Confirm whether archiving is a user-visible requirement and who may perform it. |
| OI-04 | Cancel enrollment / release seat | Not included as an independent use case. | Confirm eligibility, authorized actor, cancellation reason, and capacity effects before adding a UC. |
| OI-05 | PA3 Vision FR IDs | Not invented. Feature-level mappings are provisional. | Complete Vision Section 5, then map every FR to one or more UCs and verify acceptance conditions. |
| OI-06 | Part D specifications and IDs | This consolidated model proposes feature-prefixed IDs. | Align filenames, headings, diagrams, and references in Part D; ensure every modeled UC has one complete specification and prototype evidence. |
| OI-07 | Attribution | Source drafts contain conflicting author/reviewer details; this AI-assisted consolidation does not assert those as fact. | Replace attribution placeholders with the team's truthful performed/reviewed/edited record and disclose AI use as required. |

Before submission, confirm that every approved functional requirement appears in Section 5, every inventory item appears in exactly one diagram and has a Part D specification, every relationship is justified, and all file links and screenshots resolve.

## 8. References
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- [PA3 Vision Document](../B_Vision/Vision_Document.md) — authoritative source after the team completes and approves it.
- [PA2 Vision Document](../PA2/02-Vision-Document.md) — baseline for F01–F09, actors, product scope, and business workflows.
- PA3-2026 assignment handout — Mermaid diagrams, use-case coverage, and submission requirements (course-provided PDF; not assumed to be part of the project repository).
- Part D use-case specifications under `../D_Use_Case_Specifications/` — each model use case must have a matching specification and prototype evidence.
