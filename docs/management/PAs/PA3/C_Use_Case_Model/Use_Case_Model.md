# Use-Case Model
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

## 1. Purpose and scope
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The purpose of this Use-Case Model is to formally define the product boundary, actor roles, operational workflows, and behavioral relationships of **Nexus CRM** (Edu CRM), an admissions management system designed specifically for educational institutions, language centers, and academy training organizations.

The model is systematically derived from the approved Product Vision Document (PA2 Baseline v1.0 / PA3 Revision), the backend architectural specification baseline (`docs/backend/REQUIREMENTS.md`, `BACKEND_WORKLOG.md`), and the backend API contract specification (`src/specs/002-backend-api-contract/`). It addresses the end-to-end lifecycle of prospective students (leads)—from initial intake, team-level allocation, pipeline stage transitions, communication activity logging, placement-test and trial-class scheduling, to final student enrollment and registration against course intake capacities.

### Product Boundary and Architectural Invariants
1. **Single-Organization Boundary (`DEC-01`)**: The system operates within a single educational organization tenant using an internal `org_id`. Public self-registration and self-service student/guardian login portals are strictly out of scope.
2. **Three-Tier Role-Based and Scoped Access Control (`DEC-02`)**:
   - System Admin (`ACT-03`): Global application-wide data scope (**A**).
   - Admissions Manager (`ACT-02`): Team-level management data scope (**T**).
   - Admissions Counselor (`ACT-01`): Personal record and assigned lead ownership scope (**O**).
3. **Predefined Admissions Pipeline (`DEC-04`)**: Fixed six-stage progression (`New` $\rightarrow$ `Contacted` $\rightarrow$ `Consulting` $\rightarrow$ `Trial` $\rightarrow$ `Enrolled` / `Lost`). Custom stages or ad-hoc stage additions are prohibited. Reopening closed `Lost` leads requires manager/admin authorization with a mandatory reason.
4. **Activity and Time Invariants (`DEC-09`)**: All timestamps follow UTC persistence with local presentation in `Asia/Ho_Chi_Minh` (GMT+7). Appointment intervals require $\text{end\_time} > \text{start\_time}$ and non-overlapping schedules for counselors and students. Overdue tasks ($\text{deadline} < \text{now}$) trigger automated warnings.
5. **Enrollment Transaction and Seat Capacity (`DEC-05`, `DEC-06`)**: Converting a lead to a student, creating guardian linkages, allocating seats, and advancing pipeline status to `Enrolled` execute in a single atomic database transaction. Active registration occupies exactly one seat; class capacity is an inviolable ceiling ($\text{occupancy} \le \text{capacity}$).
6. **AI Assistant Boundary (`DEC-12`)**: The external AI service assists solely in generating email draft subjects and bodies based on sanitized lead and appointment context. Automated background email sending is excluded; counselors retain mandatory oversight to review, edit, and send emails manually.

---

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The system defines three primary human actors arranged in an inheritance (generalization) hierarchy, along with three supporting secondary subsystems.

| Actor ID | Actor | Description / goal | Parent actor, if generalized |
|---|---|---|---|
| **ACT-01** | **Admissions Counselor (Tư vấn viên / U02)** | Front-line admissions staff responsible for direct lead engagement. Goals: view assigned prospective students (`owner_id`), search suitable course offerings, record call/consultation notes, schedule placement tests and trial classes, complete follow-up tasks, request contextual AI email drafts, and view personal workload metrics. | *N/A (Base Actor)* |
| **ACT-02** | **Admissions Manager (Quản lý tuyển sinh / U01)** | Operational team lead who coordinates admissions activities across their supervised team. Goals: monitor counselor workloads, assign unassigned leads, reassign leads within team scope (`T`), oversee admissions pipeline progression, configure course programs and class intake schedules/capacities, and analyze team-level performance reports. | **ACT-01 Counselor** *(inherits all Counselor capabilities within team scope)* |
| **ACT-03** | **System Admin (Quản trị viên hệ thống)** | System and organization administrator with application-wide authority (`A`). Goals: manage staff accounts, roles, and team assignments; bootstrap system configuration; inspect immutable security audit trails; execute inter-team lead transfers; and oversee institution-wide operations. | **ACT-02 Admissions Manager** *(inherits all Manager and Counselor capabilities across the entire organization)* |
| **ACT-04** | **AI Service Provider (Dịch vụ AI bên ngoài)** | External AI engine (Anthropic Claude API via backend adapter). Goal: accept sanitized lead context, course information, and appointment schedules to generate contextual email draft subject and body strings under strict timeout and quota bounds. | *N/A (Secondary / External System)* |
| **ACT-05** | **File Parser & Validation Subsystem (Bộ phân tích tệp)** | Internal server component responsible for securely parsing uploaded UTF-8 CSV and Excel (`.xlsx`) files, validating tabular headers, enforcing data types, and rejecting formula injection syntax. | *N/A (Secondary / Internal Subsystem)* |
| **ACT-06** | **Audit Subsystem (Hệ thống kiểm toán)** | Internal logging engine that synchronously records immutable, structured audit log entries for all state mutations, authentication events, and lead reassignments. | *N/A (Secondary / Internal Subsystem)* |

```mermaid
flowchart TD
    subgraph Primary Human Actors
        counselor["Actor: Counselor (ACT-01)<br/><i>Scope: Assigned Leads (O)</i>"]
        manager["Actor: Admissions Manager (ACT-02)<br/><i>Scope: Supervised Team (T)</i>"]
        admin["Actor: System Admin (ACT-03)<br/><i>Scope: Global Application-wide (A)</i>"]
    end

    subgraph Supporting Subsystems
        ai["External System: AI Provider (ACT-04)<br/><i>Anthropic Claude API</i>"]
        parser["Internal System: File Parser (ACT-05)<br/><i>CSV / Excel Processor</i>"]
        audit["Internal System: Audit Subsystem (ACT-06)<br/><i>Immutable Audit Trail</i>"]
    end

    manager -. "generalizes" .-> counselor
    admin -. "generalizes" .-> manager

    classDef actor fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0369a1;
    classDef system fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#92400e;
    class counselor,manager,admin actor;
    class ai,parser,audit system;
```

---

## 3. Use-case inventory
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The functional scope corresponds directly to the 9 Product Features (F01–F09) defined in the Vision Document. The 8 primary use cases assigned across the 4 members for detailed specification and prototype design (Part D) are highlighted below, while F03 (Lead Management) is implemented end-to-end via Spec Kit in Part E.

| Use-case ID | Use case name | Primary actor(s) | Related FR / Feature IDs | Workflow / priority | Part D assigned member |
|---|---|---|---|---|---|
| **UC-001** | **Staff Authentication & Session Management** | ACT-01, ACT-02, ACT-03 | FR-01 / F01 | Workflow 1: Auth & Administration / High | Le Duy Tai (Member / Leader) |
| **UC-002** | **Staff Account & Team Administration** | ACT-03 | FR-01, FR-02 / F01, F02 | Workflow 1: Auth & Administration / High | Le Duy Tai (Member / Leader) |
| **UC-003** | **Lead Management & Bulk Intake** | ACT-02, ACT-03 | FR-03 / F03 | Workflow 3: Lead Intake & Allocation / High | Lam Tuan Khanh (Part E Spec Kit) |
| **UC-004** | **Admission Pipeline & Stage Transitions** | ACT-01, ACT-02, ACT-03 | FR-04 / F04 | Workflow 4: Pipeline & Care / High | Phan Le Thanh Nhan (Member 1) |
| **UC-005** | **Course Catalog & Class Intake Management** | ACT-02, ACT-03 | FR-05 / F05 | Workflow 2: Course Catalog / High | Phan Le Thanh Nhan (Member 1) |
| **UC-006** | **Activity Logging & Follow-up Task Management** | ACT-01, ACT-02, ACT-03 | FR-06 / F06 | Workflow 4: Pipeline & Care / High | **Nguyen Quang Huy (Member 2)** |
| **UC-007** | **Student Enrollment & Class Registration** | ACT-01, ACT-02, ACT-03 | FR-07 / F07 | Workflow 5: Enrollment & Registration / High | **Nguyen Quang Huy (Member 2)** |
| **UC-008** | **Admissions Dashboard & Performance Reporting** | ACT-01, ACT-02, ACT-03 | FR-08 / F08 | Workflow 5: Enrollment & Reporting / Medium | Tran Ngoc Truc Ly (Member 4 / Reviewer) |
| **UC-009** | **AI Contextual Email Draft Assistant** | ACT-01, ACT-02, ACT-03 | FR-09 / F09 | Workflow 6: AI Communication / Medium | Tran Ngoc Truc Ly (Member 4 / Reviewer) |
| **UC-010** | **Schedule Placement Tests & Trial Classes** | ACT-01, ACT-02, ACT-03 | FR-04, FR-06 / F04, F06 | Workflow 4: Pipeline & Care / Medium | Supporting Use Case |
| **UC-011** | **View System Audit Trail** | ACT-03 | FR-01 / F01 | Workflow 1: Auth & Administration / Low | Supporting Security Use Case |

---

## 4. Use-case diagrams
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

To maintain readability and architectural rigor, the use-case model is organized into six cohesive workflow diagrams. Every diagram illustrates actors, use-case nodes, `<<include>>` dependencies, `<<extend>>` conditions, and actor generalizations.

### 4.1 Workflow 1: Authentication & Staff Administration
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Governs secure system entry, user identity lifecycles, team assignments, and security audit trails.

```mermaid
flowchart LR
    admin["Actor: System Admin (ACT-03)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    auditSys["System: Audit Subsystem (ACT-06)"]

    uc001(["UC-001: Staff Authentication & Session Management"])
    uc002(["UC-002: Staff Account & Team Administration"])
    uc011(["UC-011: View System Audit Trail"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- uc001
    manager --- uc001
    admin --- uc001

    admin --- uc002
    admin --- uc011

    uc002 -. "<<include>>" .-> uc001
    uc011 -. "<<include>>" .-> uc001
    uc002 -. "<<include>>" .-> auditSys
```

### 4.2 Workflow 2: Course Catalog & Class Intake Management
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Centralizes curriculum programs, active class intakes, tuition, and seat capacity thresholds (`UC-005`).

```mermaid
flowchart LR
    admin["Actor: System Admin (ACT-03)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    uc001(["UC-001: Staff Authentication"])
    uc005(["UC-005: Course Catalog & Class Intake Management"])
    ucSearch(["Search Courses & Check Seat Capacity"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    manager --- uc005
    admin --- uc005
    counselor --- ucSearch

    uc005 -. "<<include>>" .-> uc001
    ucSearch -. "<<include>>" .-> uc001
    ucSearch -. "<<include>>" .-> uc005
```

### 4.3 Workflow 3: Lead Management & Bulk Intake (FU3 / Part E)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Covers multi-channel prospective lead intake, CSV/Excel import, and counselor assignment within team boundaries (`UC-003`).

```mermaid
flowchart LR
    admin["Actor: System Admin (ACT-03)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    parser["System: File Parser (ACT-05)"]
    audit["System: Audit Subsystem (ACT-06)"]

    uc001(["UC-001: Staff Authentication"])
    uc003(["UC-003: Lead Management & Bulk Intake"])
    ucImport(["Import CSV/Excel with Formula Checks"])
    ucAssign(["Assign & Reassign Leads"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- uc003
    manager --- uc003
    admin --- uc003

    uc003 -. "<<include>>" .-> uc001
    ucImport -. "<<include>>" .-> parser
    ucImport -. "<<extend>>" .-> uc003
    ucAssign -. "<<extend>>" .-> uc003
    ucAssign -. "<<include>>" .-> audit
```

### 4.4 Workflow 4: Pipeline & Care (F06: Activity & Task Management)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Governs counselor interactions, timeline history, follow-up deadlines, and placement/trial appointments (`UC-004`, `UC-006`, `UC-010`).

```mermaid
flowchart LR
    counselor["Actor: Counselor (ACT-01)"]
    manager["Actor: Admissions Manager (ACT-02)"]

    uc001(["UC-001: Staff Authentication"])
    uc004(["UC-004: Admission Pipeline & Stage Transitions"])
    uc006(["UC-006: Activity Logging & Follow-up Task Management"])
    uc010(["UC-010: Schedule Placement Tests & Trial Classes"])
    ucOverdue(["Handle Overdue Tasks & Reschedule"])

    manager -. "generalizes" .-> counselor

    counselor --- uc004
    counselor --- uc006
    counselor --- uc010
    manager --- uc006

    uc004 -. "<<include>>" .-> uc001
    uc006 -. "<<include>>" .-> uc001
    uc010 -. "<<include>>" .-> uc001

    uc010 -. "<<extend>>\n(On Stage = Trial)" .-> uc004
    uc010 -. "<<include>>" .-> uc006
    ucOverdue -. "<<extend>>\n(Deadline < Now)" .-> uc006
```

### 4.5 Workflow 5: Enrollment & Registration (F07: Student & Enrollment Management)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Converts enrolled leads into permanent student records, links guardians, registers into class intakes, and tracks analytics (`UC-007`, `UC-008`).

```mermaid
flowchart LR
    counselor["Actor: Counselor (ACT-01)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    admin["Actor: System Admin (ACT-03)"]

    audit["System: Audit Subsystem (ACT-06)"]

    uc001(["UC-001: Staff Authentication"])
    uc005(["UC-005: Validate Seat Capacity"])
    uc007(["UC-007: Student Enrollment & Class Registration"])
    uc008(["UC-008: Admissions Dashboard & Performance Reporting"])
    ucCancelReg(["Cancel Registration with Reason\n(Manager / Admin)"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- uc007
    manager --- uc007
    counselor --- uc008
    manager --- uc008
    admin --- uc008
    manager --- ucCancelReg
    admin --- ucCancelReg

    uc007 -. "<<include>>" .-> uc001
    uc007 -. "<<include>>" .-> uc005
    uc007 -. "<<include>>" .-> audit
    uc008 -. "<<include>>" .-> uc001
    ucCancelReg -. "<<extend>>" .-> uc007
```

### 4.6 Workflow 6: AI Communication Assistant
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Generates contextual email drafts with human-in-the-loop oversight (`UC-009`).

```mermaid
flowchart LR
    counselor["Actor: Counselor (ACT-01)"]
    ai["External System: AI Provider (ACT-04)"]

    uc001(["UC-001: Staff Authentication"])
    uc006(["UC-006: Lead Interaction Timeline"])
    uc009(["UC-009: AI Contextual Email Draft Assistant"])
    ucManualSend(["Review, Edit & Copy for Manual Email Sending"])

    counselor --- uc009

    uc009 -. "<<include>>" .-> uc001
    uc009 -. "<<include>>" .-> uc006
    uc009 -. "<<include>>" .-> ai
    ucManualSend -. "<<extend>>\n(Human Oversight)" .-> uc009
```

---

## 5. Functional-requirement coverage
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This matrix maps all nine Functional Requirements (FR-01 to FR-09) to their corresponding Use Cases, confirming 100% full coverage without functional gaps.

| Functional Requirement ID & Name | Mapped Use-case ID(s) | Diagram Location | Specification & Artifact Location | Coverage Status & Verification Criteria |
|---|---|---|---|---|
| **FR-01: Authentication & Account Management** (F01) | **UC-001**, **UC-002**, **UC-011** | Section 4.1 (Workflow 1) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Le Duy Tai) | **Covered (100%)**: Enforces secure sign-in, token validation, inactive account blocking, scoped profile management, and audit trails. |
| **FR-02: Team & Assignment Management** (F02) | **UC-002**, **UC-003** | Section 4.1 & 4.3 (Workflows 1, 3) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Le Duy Tai) | **Covered (100%)**: Supports team organization, manager-scoped lead allocation, counselor workload balancing, and cross-team admin transfer. |
| **FR-03: Lead Management & Bulk Intake** (F03) | **UC-003** | Section 4.3 (Workflow 3) | `docs/management/PAs/PA3/E_Implementation/` (Assigned: Lam Tuan Khanh / Spec Kit) | **Covered (100%)**: Standardized lead entry, CSV/Excel import with formula checks, Vietnamese phone normalization (+84), duplicate warnings, and batch previews. |
| **FR-04: Admission Pipeline Management** (F04) | **UC-004**, **UC-010** | Section 4.4 (Workflow 4) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Phan Le Thanh Nhan) | **Covered (100%)**: Enforces six fixed stages, controlled state progression, mandatory Lost reasons, and placement/trial appointment results. |
| **FR-05: Course Catalog & Intake Management** (F05) | **UC-005** | Section 4.2 (Workflow 2) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Phan Le Thanh Nhan) | **Covered (100%)**: Program curriculum, active class intake dates, tuition rates, and available seat capacity constraints. |
| **FR-06: Activity & Follow-up Task Management** (F06) | **UC-006**, **UC-010** | Section 4.4 (Workflow 4) | `docs/management/PAs/PA3/D_Use_Case_Specifications/UC-006_Activity_Task_Management.md` (Assigned: **Nguyen Quang Huy**) | **Covered (100%)**: Unified interaction timeline, call notes, follow-up deadlines, overdue tracking, and non-overlapping appointment calendars (`DEC-09`). |
| **FR-07: Student Enrollment & Class Registration** (F07) | **UC-007** | Section 4.5 (Workflow 5) | `docs/management/PAs/PA3/D_Use_Case_Specifications/UC-007_Student_Enrollment_Management.md` (Assigned: **Nguyen Quang Huy**) | **Covered (100%)**: Atomic conversion of Enrolled leads into student profiles, guardian linkage, duplicate prevention, and seat allocation (`DEC-05`, `DEC-06`). |
| **FR-08: Admissions Dashboard & Reporting** (F08) | **UC-008** | Section 4.5 (Workflow 5) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Tran Ngoc Truc Ly) | **Covered (100%)**: Role-scoped metrics (counselor conversion rates, stage snapshots, intake capacity occupancy, Lost reason distributions). |
| **FR-09: AI Email Draft Assistant** (F09) | **UC-009** | Section 4.6 (Workflow 6) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Tran Ngoc Truc Ly) | **Covered (100%)**: 4 supported draft purposes (consultation, follow-up, appointment confirmation, trial reminder) with human-in-the-loop review (`DEC-12`). |

---

## 6. Relationship notes and business rules
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Actor Generalization Rationale
Nexus CRM employs an explicit actor generalization model:
$$\text{System Admin (ACT-03)} \succ \text{Admissions Manager (ACT-02)} \succ \text{Admissions Counselor (ACT-01)}$$
- **Counselor (`ACT-01`)**: Has operational ownership scope (**O**). Can only view and mutate leads, timeline entries, appointments, and tasks where `owner_id == currentUser.id`.
- **Manager (`ACT-02`)**: Inherits all Counselor operations, but the data filter expands to team scope (**T**). The Manager can view all leads assigned to counselors in their supervised team, assign unassigned leads, and reassign active leads between team members.
- **System Admin (`ACT-03`)**: Inherits all Manager operations with global application-wide scope (**A**). Admin handles cross-team reassignments, system configuration, user lifecycles, and audit compliance.

### 6.2 Key `<<include>>` Dependencies
1. **`UC-001 (Staff Authentication)` as Common Precondition**: All protected use cases include `UC-001`. The backend validates JWT bearer tokens, checks account active status, and binds permissions before executing any business logic.
2. **`UC-005 (Check Seat Capacity)` in `UC-007 (Enrollment)`**: Registering a student requires verifying that the target class intake has remaining available capacity ($\text{occupancy} < \text{capacity}$). If full, the registration is rejected.
3. **`UC-006 (Lead Timeline)` in `UC-009 (AI Draft)`**: AI draft generation includes authorized lead consultation notes to synthesize contextual emails.

### 6.3 Key `<<extend>>` Conditions
1. **`UC-010 (Schedule Trial)` extending `UC-004 (Pipeline Transition)`**: When a lead reaches the `Trial` stage, the counselor may schedule a placement test or trial class.
2. **Mandatory Lost Reason extending `UC-004 (Pipeline Transition)`**: Whenever a user transitions a lead from any active stage to `Lost`, the system conditionally triggers an extension requiring a structured Lost reason and notes.
3. **Cancellation Reason extending `UC-007 (Enrollment)`**: When an Admin or Manager cancels an active student registration, the system requires a mandatory cancellation reason, releasing 1 seat back to the intake.

---

## 7. References
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Nexus CRM Vision Document (v1.0 / PA2)**: `docs/management/PAs/PA2/02-Vision-Document.md` (Features F01–F09, Needs N01–N09, Position Statements).
2. **Nexus CRM Backend Requirements & Invariants**: `docs/backend/REQUIREMENTS.md` (Approved Decisions DEC-01 to DEC-12, Functional Groups G1–G9).
3. **Backend API Contract Specification**: `src/specs/002-backend-api-contract/spec.md` (REST schema, error codes, and permission invariants).
4. **Use Case Specifications (Part D)**:
   - `docs/management/PAs/PA3/D_Use_Case_Specifications/UC-006_Activity_Task_Management.md` (v1.0, Nguyen Quang Huy).
   - `docs/management/PAs/PA3/D_Use_Case_Specifications/UC-007_Student_Enrollment_Management.md` (v1.0, Nguyen Quang Huy).
5. **PA3 Assignment Specification & Rubrics**: HCMUS CS300 / CSC13002 Introduction to Software Engineering (PA3 Guidelines, Group 07 Task Distribution).
