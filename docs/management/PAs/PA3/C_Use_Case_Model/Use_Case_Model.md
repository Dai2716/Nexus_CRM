# Use-Case Model
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

## 1. Purpose and scope
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The purpose of this Use-Case Model is to formally define the functional boundary, actor interactions, operational workflows, and behavioral relationships of **Nexus CRM** (Edu CRM), an admissions management platform designed specifically for educational institutions, language centers, and academy training organizations.

The model is systematically derived from the approved Product Vision Document (PA2 Baseline v1.0 / PA3 Revision), the backend architectural specification baseline (`docs/backend/REQUIREMENTS.md`, `BACKEND_WORKLOG.md`), and the API contract specification (`src/specs/002-backend-api-contract/`). It addresses the end-to-end lifecycle of prospective students (leads)—from initial multi-channel intake and bulk tabular import, counselor assignment, stage-based consultation pipeline tracking, placement-test and trial-class coordination, to final enrollment and registration against course intake capacities.

### Product Boundary and Constraints
1. **Single-Organization Boundary (`DEC-01`)**: The system operates within a single educational organization tenant using an internal `org_id`. Public self-registration and self-service student/guardian login portals are strictly out of scope.
2. **Three-Tier Role-Based and Scoped Access Control (`DEC-02`)**:
   - System Admin (`ACT-03`): Global application-wide data scope (**A**).
   - Admissions Manager (`ACT-02`): Team-level management data scope (**T**).
   - Admissions Counselor (`ACT-01`): Personal record and assigned lead ownership scope (**O**).
3. **Predefined Admissions Pipeline (`DEC-04`)**: Fixed six-stage progression (`New` $\rightarrow$ `Contacted` $\rightarrow$ `Consulting` $\rightarrow$ `Trial` $\rightarrow$ `Enrolled` / `Lost`). Custom stages or ad-hoc stage additions are prohibited. Reopening closed `Lost` leads requires manager/admin authorization with mandatory audit rationale.
4. **Safe Bulk Import Boundary (`DEC-07`)**: Upload limits of 5 MiB and 1,000 rows per file. Formula cells and malformed rows are strictly rejected to prevent CSV injection. Batch previews are ephemeral and commit atomically under an all-or-nothing transaction.
5. **Atomic Lead Handover (`DEC-08`)**: Explicit reassignment transfers lead ownership, active tasks, and upcoming appointments atomically within a single database transaction, rolling back completely on any failure to preserve data integrity.
6. **AI Assistant Boundary (`DEC-12`)**: The external AI service assists solely in generating email draft subjects and bodies based on authorized lead and appointment context. Automated background email dispatching is excluded; counselors retain mandatory oversight to review, edit, and send emails manually via external email clients.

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

The complete system capability is partitioned into **14 Use Cases** categorized across six functional workflows. The 8 primary use cases assigned for detailed specification and prototype design (Part D) are explicitly designated.

| Use-case ID | Use case name | Primary actor(s) | Related FR IDs | Workflow / priority | Part D assigned member |
|---|---|---|---|---|---|
| **UC-001** | **Staff Authentication & Session Management** | ACT-01, ACT-02, ACT-03 | FR-01 / F01 | Workflow 1: Auth & Administration / High | Le Duy Tai |
| **UC-002** | **Staff Account & Role Administration** | ACT-03 | FR-01, FR-02 / F01, F02 | Workflow 1: Auth & Administration / High | Le Duy Tai |
| **UC-003** | **Team Structure & Counselor Organization** | ACT-03 | FR-02 / F02 | Workflow 1: Auth & Administration / Medium | Group 07 Baseline |
| **UC-004** | **Course Catalog & Class Intake Management** | ACT-02, ACT-03 | FR-05 / F05 | Workflow 2: Course Catalog / High | Phan Le Thanh Nhan |
| **UC-005** | **Create & Manage Prospective Leads** | ACT-01, ACT-02, ACT-03 | FR-03 / F03 | Workflow 3: Lead Intake & Assignment / High | Phan Le Thanh Nhan |
| **UC-006** | **Import Leads via CSV/Excel** | ACT-02, ACT-03 | FR-03 / F03 | Workflow 3: Lead Intake & Assignment / High | Nguyen Quang Huy (Completed v1.1) |
| **UC-007** | **Assign & Reassign Leads** | ACT-02, ACT-03 | FR-02, FR-03 / F02, F03 | Workflow 3: Lead Intake & Assignment / High | Nguyen Quang Huy (Completed v1.1) |
| **UC-008** | **Manage Admission Pipeline & Stage Transitions** | ACT-01, ACT-02, ACT-03 | FR-04 / F04 | Workflow 4: Pipeline & Care / High | Tran Ngoc Truc Ly |
| **UC-009** | **Student Enrollment & Class Registration** | ACT-01, ACT-02, ACT-03 | FR-07 / F07 | Workflow 5: Enrollment & Reporting / High | Tran Ngoc Truc Ly |
| **UC-010** | **Schedule Placement Tests & Trial Classes** | ACT-01, ACT-02, ACT-03 | FR-04, FR-06 / F04, F06 | Workflow 4: Pipeline & Care / Medium | Group 07 Baseline |
| **UC-011** | **Activity Logging & Follow-up Task Management** | ACT-01, ACT-02, ACT-03 | FR-06 / F06 | Workflow 4: Pipeline & Care / Medium | Group 07 Baseline |
| **UC-012** | **Admissions Dashboard & Performance Reporting** | ACT-01, ACT-02, ACT-03 | FR-08 / F08 | Workflow 5: Enrollment & Reporting / Medium | Group 07 Baseline |
| **UC-013** | **Generate AI Contextual Email Draft** | ACT-01, ACT-02, ACT-03 | FR-09 / F09 | Workflow 6: AI Communication / Medium | Group 07 Baseline |
| **UC-014** | **View System Audit Trail** | ACT-03 | FR-01 / F01 | Workflow 1: Auth & Administration / Low | Group 07 Baseline |

---

## 4. Use-case diagrams
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

To ensure clarity and architectural rigor, the use-case model is organized into six cohesive workflow diagrams. Every diagram illustrates actors, use-case nodes, `<<include>>` dependencies, `<<extend>>` conditions, and actor generalizations.

### 4.1 Workflow 1: Authentication & Staff Administration
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This workflow governs secure system entry, user identity lifecycle, team structure, and compliance auditing. Access to all protected administrative features strictly requires valid session authentication (`UC-001`).

```mermaid
flowchart LR
    admin["Actor: System Admin (ACT-03)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    auditSys["System: Audit Subsystem (ACT-06)"]

    uc001(["UC-001: Staff Authentication & Session Management"])
    uc002(["UC-002: Staff Account & Role Administration"])
    uc003(["UC-003: Team Structure & Staff Organization"])
    uc014(["UC-014: View System Audit Trail"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- uc001
    manager --- uc001
    admin --- uc001

    admin --- uc002
    admin --- uc003
    admin --- uc014

    uc002 -. "<<include>>" .-> uc001
    uc003 -. "<<include>>" .-> uc001
    uc014 -. "<<include>>" .-> uc001

    uc002 -. "<<include>>" .-> auditSys
    uc003 -. "<<include>>" .-> auditSys
```

### 4.2 Workflow 2: Course Catalog & Class Intake Management
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This workflow provides centralized curriculum management. Managers and Admins configure courses, active class intakes, schedules, and maximum student capacities (`UC-004`). Counselors access read-only catalog data to search and evaluate suitable courses during lead consultation.

```mermaid
flowchart LR
    admin["Actor: System Admin (ACT-03)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    uc001(["UC-001: Staff Authentication"])
    uc004(["UC-004: Course Catalog & Class Intake Management"])
    ucSearch(["Search Courses & Check Seat Capacity"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    manager --- uc004
    admin --- uc004
    counselor --- ucSearch

    uc004 -. "<<include>>" .-> uc001
    ucSearch -. "<<include>>" .-> uc001
    ucSearch -. "<<include>>" .-> uc004
```

### 4.3 Workflow 3: Lead Intake, Import & Assignment Workflow
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This workflow covers the core intake pipeline: manual creation (`UC-005`), bulk CSV/Excel import (`UC-006`), and counselor assignment/reassignment (`UC-007`). Bulk import delegates file verification to the internal parser subsystem (`ACT-05`) and optionally triggers automated counselor assignment (`UC-007`).

```mermaid
flowchart LR
    admin["Actor: System Admin (ACT-03)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    parser["System: File Parser (ACT-05)"]
    audit["System: Audit Subsystem (ACT-06)"]

    uc001(["UC-001: Staff Authentication"])
    uc005(["UC-005: Create & Manage Prospective Leads"])
    uc006(["UC-006: Import Leads via CSV/Excel"])
    uc007(["UC-007: Assign & Reassign Leads"])
    ucInterTeam(["Reassign Leads Inter-Team (Cross-Team)"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- uc005
    manager --- uc005
    manager --- uc006
    manager --- uc007
    admin --- uc007
    admin --- ucInterTeam

    uc005 -. "<<include>>" .-> uc001
    uc006 -. "<<include>>" .-> uc001
    uc007 -. "<<include>>" .-> uc001

    uc006 -. "<<include>>" .-> parser
    uc006 -. "<<extend>>\n(Optional Lead Assignment)" .-> uc007
    uc007 -. "<<include>>" .-> audit

    ucInterTeam -. "<<extend>>\n(Admin Cross-Team Scope)" .-> uc007
```

### 4.4 Workflow 4: Admissions Pipeline, Scheduling & Activity Tracking
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This workflow coordinates counseling operations. Leads advance through the 6 fixed pipeline stages (`UC-008`). Reaching the `Trial` stage extends to scheduling placement tests or trial classes (`UC-010`). All interactions, calls, and follow-up tasks are logged to the immutable timeline (`UC-011`). Marking a lead as `Lost` mandates a structured reason.

```mermaid
flowchart LR
    counselor["Actor: Counselor (ACT-01)"]
    manager["Actor: Admissions Manager (ACT-02)"]

    uc001(["UC-001: Staff Authentication"])
    uc008(["UC-008: Manage Admission Pipeline & Stage Transitions"])
    uc010(["UC-010: Schedule Placement Tests & Trial Classes"])
    uc011(["UC-011: Activity Logging & Follow-up Task Management"])
    ucLostReason(["Provide Mandatory Lost Reason"])

    manager -. "generalizes" .-> counselor

    counselor --- uc008
    counselor --- uc010
    counselor --- uc011
    manager --- uc008

    uc008 -. "<<include>>" .-> uc001
    uc010 -. "<<include>>" .-> uc001
    uc011 -. "<<include>>" .-> uc001

    uc008 -. "<<include>>" .-> uc011
    uc010 -. "<<extend>>\n(On Stage = Trial)" .-> uc008
    ucLostReason -. "<<extend>>\n(On Transition to Lost)" .-> uc008
```

### 4.5 Workflow 5: Student Enrollment & Admissions Reporting
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This workflow represents the culmination of successful counseling: converting qualified leads into permanent student records and registering them into an active class intake (`UC-009`). It also encompasses real-time dashboard analytics (`UC-012`).

```mermaid
flowchart LR
    counselor["Actor: Counselor (ACT-01)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    admin["Actor: System Admin (ACT-03)"]

    audit["System: Audit Subsystem (ACT-06)"]

    uc001(["UC-001: Staff Authentication"])
    uc004(["UC-004: Check Intake Capacity"])
    uc008(["UC-008: Transition to Enrolled Stage"])
    uc009(["UC-009: Student Enrollment & Class Registration"])
    uc012(["UC-012: Admissions Dashboard & Performance Reporting"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- uc009
    manager --- uc009
    counselor --- uc012
    manager --- uc012
    admin --- uc012

    uc009 -. "<<include>>" .-> uc001
    uc012 -. "<<include>>" .-> uc001

    uc009 -. "<<include>>" .-> uc004
    uc009 -. "<<include>>" .-> uc008
    uc009 -. "<<include>>" .-> audit
```

### 4.6 Workflow 6: AI-Assisted Communication Assistant
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This workflow assists counselors in drafting personalized admissions emails (`UC-013`). The backend sanitizes lead and appointment context before communicating with the external AI provider (`ACT-04`). The generated draft is delivered to the counselor for manual review, editing, and copying.

```mermaid
flowchart LR
    counselor["Actor: Counselor (ACT-01)"]
    ai["External System: AI Provider (ACT-04)"]

    uc001(["UC-001: Staff Authentication"])
    uc011(["UC-011: Lead Interaction Timeline"])
    uc013(["UC-013: Generate AI Contextual Email Draft"])
    ucManualSend(["Review, Edit & Copy for Manual Email Sending"])

    counselor --- uc013

    uc013 -. "<<include>>" .-> uc001
    uc013 -. "<<include>>" .-> uc011
    uc013 -. "<<include>>" .-> ai
    ucManualSend -. "<<extend>>\n(Human-in-the-Loop Review)" .-> uc013
```

---

## 5. Functional-requirement coverage
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This traceability matrix maps all nine Functional Requirements (FR-01 to FR-09) defined in the Product Vision Document to the corresponding Use Cases, confirming 100% complete coverage without functional gaps.

| Functional Requirement ID & Name | Mapped Use-case ID(s) | Diagram Location | Specification & Artifact Location | Coverage Status & Verification Criteria |
|---|---|---|---|---|
| **FR-01: Authentication & Account Management** (F01) | **UC-001**, **UC-002**, **UC-014** | Section 4.1 (Workflow 1) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Le Duy Tai) | **Covered (100%)**: Enforces secure sign-in, token validation, inactive account blocking, scoped profile management, and audit trails. |
| **FR-02: Team & Assignment Management** (F02) | **UC-002**, **UC-003**, **UC-007** | Section 4.1 & 4.3 (Workflows 1, 3) | `docs/management/PAs/PA3/D_Use_Case_Specifications/UC-007_Assign_Reassign_Leads.md` (Assigned: Nguyen Quang Huy) | **Covered (100%)**: Supports team organization, manager-scoped lead allocation, counselor workload balancing, and cross-team admin transfer. |
| **FR-03: Lead Management & Bulk Intake** (F03) | **UC-005**, **UC-006**, **UC-007** | Section 4.3 (Workflow 3) | `docs/management/PAs/PA3/D_Use_Case_Specifications/UC-006_Import_Leads.md` (Assigned: Nguyen Quang Huy) | **Covered (100%)**: Standardized lead entry, CSV/Excel import with formula checks, Vietnamese phone normalization (+84), duplicate warnings, and batch previews. |
| **FR-04: Admission Pipeline Management** (F04) | **UC-008**, **UC-010** | Section 4.4 (Workflow 4) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Tran Ngoc Truc Ly) | **Covered (100%)**: Enforces six fixed stages, controlled state progression, mandatory Lost reasons, and placement/trial appointment results. |
| **FR-05: Course Catalog & Intake Management** (F05) | **UC-004** | Section 4.2 (Workflow 2) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Phan Le Thanh Nhan) | **Covered (100%)**: Program curriculum, active class intake dates, tuition rates, and available seat capacity constraints. |
| **FR-06: Activity & Follow-up Task Management** (F06) | **UC-010**, **UC-011** | Section 4.4 (Workflow 4) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Group 07 Baseline) | **Covered (100%)**: Unified interaction timeline, call notes, follow-up deadlines, overdue tracking, and non-overlapping appointment calendars. |
| **FR-07: Student Enrollment & Class Registration** (F07) | **UC-009** | Section 4.5 (Workflow 5) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Assigned: Tran Ngoc Truc Ly) | **Covered (100%)**: Atomic conversion of Enrolled leads into student profiles, guardian linkage, duplicate prevention, and seat allocation. |
| **FR-08: Admissions Dashboard & Reporting** (F08) | **UC-012** | Section 4.5 (Workflow 5) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Group 07 Baseline) | **Covered (100%)**: Role-scoped metrics (counselor conversion rates, stage snapshots, intake capacity occupancy, Lost reason distributions). |
| **FR-09: AI Email Draft Assistant** (F09) | **UC-013** | Section 4.6 (Workflow 6) | `docs/management/PAs/PA3/D_Use_Case_Specifications/` (Group 07 Baseline) | **Covered (100%)**: 4 supported draft purposes (consultation, follow-up, appointment confirmation, trial reminder) with human-in-the-loop review. |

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
2. **`UC-004 (Check Intake Capacity)` in `UC-009 (Enrollment)`**: Registering a student requires verifying that the target class intake has remaining available capacity ($\text{occupancy} < \text{capacity}$). If full, the registration is rejected.
3. **`UC-008 (Transition to Enrolled)` in `UC-009 (Enrollment)`**: Successful enrollment atomically advances the lead's pipeline status to `Enrolled` within the same database transaction (`DEC-05`).
4. **`ACT-05 (File Parser)` in `UC-006 (Import)`**: Import processing unconditionally invokes the parser subsystem to validate MIME type, file signature, row constraints ($\le 1,000$ rows), and formula presence.

### 6.3 Key `<<extend>>` Conditions
1. **`UC-007 (Assign Lead)` extending `UC-006 (Import Leads)`**: During tabular import, the user can optionally select a target counselor to immediately assign all newly imported valid leads upon batch commit.
2. **Mandatory Lost Reason extending `UC-008 (Pipeline Transition)`**: Whenever a user transitions a lead from any active stage to `Lost`, the system conditionally triggers an extension requiring a structured Lost reason and notes.
3. **`UC-010 (Schedule Trial)` extending `UC-008 (Pipeline Transition)`**: When a lead reaches the `Trial` stage, the user may schedule a placement test or trial class.
4. **`UC-013 (AI Email Draft)` extending `UC-011 (Activity Timeline)`**: From an active lead's interaction timeline, a counselor can invoke the AI assistant to draft contextual follow-up emails.

### 6.4 Core Business Invariants & Integrity Rules
- **Contact De-duplication (`DEC-03`)**: Learner emails are matched case-insensitively. Vietnamese phone numbers are normalized to E.164 standard (`+84`). Matching email OR normalized phone triggers duplicate detection.
- **Stage Progression Invariants (`DEC-04`)**: Pipeline stages are strictly linear and immutable: `New` $\rightarrow$ `Contacted` $\rightarrow$ `Consulting` $\rightarrow$ `Trial` $\rightarrow$ `Enrolled`. Skipping `Trial` directly to `Enrolled` is permitted only when approved placement evidence exists. `Enrolled` is terminal.
- **Single-Transaction Lead Transfer (`DEC-08`)**: Reassigning a lead transfers ownership, pending follow-up tasks, and scheduled appointments atomically. A failure in reassigning any associated task or appointment rolls back the entire transaction.
- **AI Safety & Privacy (`DEC-12`)**: Only sanitized lead fields (first name, interested course, scheduled appointment time) are transmitted to the external AI provider. No credentials, tokens, or unredacted confidential data are exposed.

---

## 7. References
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Nexus CRM Vision Document (v1.0 / PA2)**: `docs/management/PAs/PA2/02-Vision-Document.md` (Features F01–F09, Needs N01–N09, Position Statements).
2. **Nexus CRM Backend Requirements & Invariants**: `docs/backend/REQUIREMENTS.md` (Approved Decisions DEC-01 to DEC-12, Functional Groups G1–G9).
3. **Backend API Contract Specification**: `src/specs/002-backend-api-contract/spec.md` (REST schema, error codes, and permission invariants).
4. **Use Case Specifications (Part D)**:
   - `docs/management/PAs/PA3/D_Use_Case_Specifications/UC-006_Import_Leads.md` (v1.1, Nguyen Quang Huy).
   - `docs/management/PAs/PA3/D_Use_Case_Specifications/UC-007_Assign_Reassign_Leads.md` (v1.1, Nguyen Quang Huy).
5. **PA3 Assignment Specification & Rubrics**: HCMUS CS300 / CSC13002 Introduction to Software Engineering (PA3 Guidelines, Group 07 Task Distribution).
