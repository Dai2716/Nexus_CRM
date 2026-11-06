# Use-Case Model
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

## 1. Purpose and scope
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The purpose of this Use-Case Model is to formally define the product boundary, actor roles, operational workflows, and behavioral relationships of **Nexus CRM** (Edu CRM), an admissions management system designed specifically for educational institutions, language centers, and academy training organizations.

The model is systematically derived from the approved Product Vision Document (PA2 Baseline v1.0 / PA3 Revision), the backend architectural specification baseline (`docs/backend/REQUIREMENTS.md`, `BACKEND_WORKLOG.md`), and the backend API contract specification (`src/specs/002-backend-api-contract/`). The system architecture is organized into **9 core Product Features (F01–F09)**, where each Feature forms a dedicated functional unit comprising modular Use Cases.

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

In accordance with the team structure, each Product Feature (F01–F09) forms an independent specification folder containing modular Use Cases. The 5 members share the specification workload (Tài: F01/F02; Khánh: F03/Part E Spec Kit; **Nhân: F04/F05**; **Huy: F06/F07**; Ly: F08/F09).

| Feature Folder | Use-case ID & File Name | Use Case Name | Primary Actor(s) | Related FR | Assigned Member |
|---|---|---|---|---|---|
| **F01 & F02** | `UC-001_Login.md`<br>`UC-002_Logout.md`<br>`UC-003_Update_Profile.md`<br>`UC-004_Create_Staff.md` | Staff Authentication, Session, and Account Management | ACT-01, ACT-02, ACT-03 | FR-01, FR-02 | Le Duy Tai |
| **F03** | `UC-001_Create_Lead.md`<br>`UC-002_Import_Leads.md`<br>`UC-003_Assign_Lead.md` | Lead Intake, Bulk Import, and Counselor Allocation | ACT-02, ACT-03 | FR-03 | Lam Tuan Khanh (Part E Spec Kit) |
| **F04** | **`UC-001_Pipeline_Transition.md`**<br>**`UC-002_Trial_Result.md`**<br>**`UC-003_View_Pipeline_History.md`** | • UC-001: Pipeline Stage Transitions (Chuyển giai đoạn đường ống)<br>• UC-002: Record Placement / Trial Results (Ghi nhận kết quả thi xếp lớp / học thử)<br>• UC-003: View Pipeline History (Xem lịch sử chuyển đổi trạng thái) | ACT-01, ACT-02 | FR-04 | **Phan Le Thanh Nhan** |
| **F05** | **`UC-001_Course_Catalog.md`**<br>**`UC-002_Intake_Management.md`**<br>**`UC-003_Search_Course.md`**<br>**`UC-004_Course_Suggestion.md`** | • UC-001: Course Catalog Management (Quản lý danh mục khóa học)<br>• UC-002: Intake Management (Quản lý đợt mở lớp & sức chứa)<br>• UC-003: Search Courses & Check Seat Capacity (Tìm kiếm khóa học & kiểm tra chỗ trống)<br>• UC-004: Generate Rule-Based Course Suggestions (Gợi ý khóa học theo quy tắc) | ACT-01, ACT-02 | FR-05 | **Phan Le Thanh Nhan** |
| **F06** | **`UC-001_Log_Lead_Interaction.md`** | **Ghi nhận Tương tác & Dòng thời gian Lead (Timeline Feed)** | ACT-01, ACT-02 | FR-06 | **Nguyen Quang Huy** |
| **F06** | **`UC-002_Manage_Follow_Up_Tasks.md`** | **Quản lý Công việc Theo dõi & Xử lý Quá hạn (Overdue Tasks)** | ACT-01, ACT-02 | FR-06 | **Nguyen Quang Huy** |
| **F06** | **`UC-003_Schedule_Placement_and_Trial.md`** | **Xếp lịch Thi thử & Học thử (Placement / Trial Scheduling)** | ACT-01, ACT-02 | FR-04, FR-06 | **Nguyen Quang Huy** |
| **F07** | **`UC-001_Convert_Lead_To_Student.md`** | **Chuyển đổi Lead thành Học viên & Hồ sơ Phụ huynh (Guardian Linkage)** | ACT-01, ACT-02 | FR-07 | **Nguyen Quang Huy** |
| **F07** | **`UC-002_Enroll_Class_Intake.md`** | **Đăng ký Đợt mở lớp & Kiểm tra Sức chứa (Seat Capacity)** | ACT-01, ACT-02 | FR-07, FR-05 | **Nguyen Quang Huy** |
| **F07** | **`UC-003_Cancel_Class_Registration.md`** | **Hủy Ghi danh Lớp học kèm Lý do bắt buộc (Manager/Admin)** | ACT-02, ACT-03 | FR-07 | **Nguyen Quang Huy** |
| **F08 & F09** | `UC-001_Admissions_Dashboard.md`<br>`UC-002_Generate_AI_Draft.md` | Admissions Analytics & AI-assisted Email Drafts | ACT-01, ACT-02, ACT-03 | FR-08, FR-09 | Tran Ngoc Truc Ly |

---

## 4. Use-case diagrams
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

To maintain readability and architectural rigor, the use-case model is organized into six cohesive workflow diagrams. Every diagram illustrates actors, use-case nodes, `<<include>>` dependencies, `<<extend>>` conditions, and actor generalizations.

### 4.1 Workflow 1: Authentication & Staff Administration (F01 & F02)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Governs secure system entry, user identity lifecycles, team assignments, and security audit trails.

```mermaid
flowchart LR
    admin["Actor: System Admin (ACT-03)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    auditSys["System: Audit Subsystem (ACT-06)"]

    ucLogin(["F01: User Login & Session"])
    ucLogout(["F01: User Logout"])
    ucStaff(["F02: Create & Manage Staff"])
    ucAudit(["View System Audit Trail"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- ucLogin
    counselor --- ucLogout
    manager --- ucLogin
    admin --- ucLogin
    admin --- ucStaff
    admin --- ucAudit

    ucStaff -. "<<include>>" .-> ucLogin
    ucStaff -. "<<include>>" .-> auditSys
    ucAudit -. "<<include>>" .-> ucLogin
```

### 4.2 Workflow 2: Course Catalog & Class Intake Management (F05)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Centralizes curriculum programs, active class intakes, tuition, and seat capacity thresholds across four modular use cases (`F05: UC-001` to `UC-004`).

```mermaid
flowchart LR
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    ucLogin(["Staff Authentication"])
    ucCatalog(["F05 / UC-001: Course Catalog Management"])
    ucIntake(["F05 / UC-002: Intake Management"])
    ucSearch(["F05 / UC-003: Search Courses & Check Seat Capacity"])
    ucSuggest(["F05 / UC-004: Rule-Based Course Suggestions"])

    manager -. "generalizes" .-> counselor

    manager --- ucCatalog
    manager --- ucIntake
    counselor --- ucSearch
    counselor --- ucSuggest

    ucCatalog -. "<<include>>" .-> ucLogin
    ucIntake -. "<<include>>" .-> ucLogin
    ucSearch -. "<<include>>" .-> ucLogin
    ucSuggest -. "<<include>>" .-> ucLogin
    ucIntake -. "<<include>>" .-> ucCatalog
    ucSearch -. "<<include>>" .-> ucIntake
    ucSuggest -. "<<extend>>" .-> ucSearch
```

### 4.3 Workflow 3: Lead Management & Bulk Intake (F03 — Part E Spec Kit)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Covers multi-channel prospective lead intake, CSV/Excel import, and counselor assignment within team boundaries.

```mermaid
flowchart LR
    admin["Actor: System Admin (ACT-03)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    parser["System: File Parser (ACT-05)"]
    audit["System: Audit Subsystem (ACT-06)"]

    ucLogin(["Staff Authentication"])
    ucCreateLead(["F03: Create Prospective Lead"])
    ucImport(["F03: Import CSV/Excel with Formula Checks"])
    ucAssign(["F03: Assign & Reassign Leads"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- ucCreateLead
    manager --- ucCreateLead
    manager --- ucImport
    manager --- ucAssign
    admin --- ucAssign

    ucCreateLead -. "<<include>>" .-> ucLogin
    ucImport -. "<<include>>" .-> ucLogin
    ucImport -. "<<include>>" .-> parser
    ucAssign -. "<<include>>" .-> ucLogin
    ucAssign -. "<<include>>" .-> audit
```

### 4.4 Workflow 4: Pipeline Progression & Care (F04 & F06)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Governs counselor interactions, timeline history, follow-up deadlines, placement/trial appointments, and pipeline state progression (`F04: UC-001`–`UC-003` and `F06: UC-001`–`UC-003`).

```mermaid
flowchart LR
    admin["Actor: System Admin (ACT-03)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    counselor["Actor: Counselor (ACT-01)"]

    ucLogin(["Staff Authentication"])
    ucPipeline(["F04 / UC-001: Pipeline Stage Transitions"])
    ucResult(["F04 / UC-002: Record Placement & Trial Results"])
    ucHistory(["F04 / UC-003: View Pipeline History"])

    uc001(["F06 / UC-001: Log Lead Interaction & Timeline"])
    uc002(["F06 / UC-002: Manage Follow-up Tasks & Overdue"])
    uc003(["F06 / UC-003: Schedule Placement & Trial"])
    ucOverdue(["Handle Overdue Tasks & Reschedule"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- ucPipeline
    counselor --- ucResult
    counselor --- ucHistory
    counselor --- uc001
    counselor --- uc002
    counselor --- uc003
    manager --- uc002
    manager --- ucPipeline

    ucPipeline -. "<<include>>" .-> ucLogin
    ucResult -. "<<include>>" .-> ucLogin
    ucHistory -. "<<include>>" .-> ucLogin
    uc001 -. "<<include>>" .-> ucLogin
    uc002 -. "<<include>>" .-> ucLogin
    uc003 -. "<<include>>" .-> ucLogin

    uc003 -. "<<extend>>\n(On Stage = Trial)" .-> ucPipeline
    ucResult -. "<<extend>>\n(After Appointment)" .-> uc003
    ucHistory -. "<<include>>\n(Audits Transitions)" .-> ucPipeline
    uc003 -. "<<include>>" .-> uc001
    ucOverdue -. "<<extend>>\n(Deadline < Now)" .-> uc002
```

### 4.5 Workflow 5: Enrollment & Registration (F07: Student & Enrollment Management)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Converts enrolled leads into permanent student records, links guardians, registers into class intakes, and tracks analytics (`F07: UC-001`, `UC-002`, `UC-003`).

```mermaid
flowchart LR
    counselor["Actor: Counselor (ACT-01)"]
    manager["Actor: Admissions Manager (ACT-02)"]
    admin["Actor: System Admin (ACT-03)"]

    audit["System: Audit Subsystem (ACT-06)"]

    ucLogin(["Staff Authentication"])
    ucCapacity(["F05: Check Seat Capacity"])
    uc001(["F07 / UC-001: Convert Lead to Student & Guardian"])
    uc002(["F07 / UC-002: Enroll Class Intake & Seat Check"])
    uc003(["F07 / UC-003: Cancel Class Registration"])
    ucReport(["F08: Admissions Reporting"])

    admin -. "generalizes" .-> manager
    manager -. "generalizes" .-> counselor

    counselor --- uc001
    counselor --- uc002
    manager --- uc001
    manager --- uc002
    manager --- uc003
    admin --- uc003
    counselor --- ucReport
    manager --- ucReport
    admin --- ucReport

    uc001 -. "<<include>>" .-> ucLogin
    uc002 -. "<<include>>" .-> ucLogin
    uc002 -. "<<include>>" .-> uc001
    uc002 -. "<<include>>" .-> ucCapacity
    uc002 -. "<<include>>" .-> audit
    uc003 -. "<<include>>" .-> ucLogin
    uc003 -. "<<include>>" .-> audit
    uc003 -. "<<extend>>" .-> uc002
    ucReport -. "<<include>>" .-> ucLogin
```

### 4.6 Workflow 6: AI Communication Assistant (F09)
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Generates contextual email drafts with human-in-the-loop oversight.

```mermaid
flowchart LR
    counselor["Actor: Counselor (ACT-01)"]
    ai["External System: AI Provider (ACT-04)"]

    ucLogin(["Staff Authentication"])
    ucTimeline(["F06 / UC-001: Lead Interaction Timeline"])
    ucDraft(["F09: Generate AI Contextual Email Draft"])
    ucManualSend(["Review, Edit & Copy for Manual Email Sending"])

    counselor --- ucDraft

    ucDraft -. "<<include>>" .-> ucLogin
    ucDraft -. "<<include>>" .-> ucTimeline
    ucDraft -. "<<include>>" .-> ai
    ucManualSend -. "<<extend>>\n(Human Oversight)" .-> ucDraft
```

---

## 5. Functional-requirement coverage
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This matrix maps all nine Functional Requirements (FR-01 to FR-09) to their corresponding Feature folders and Use Cases, confirming 100% full coverage without functional gaps.

| Functional Requirement ID & Name | Mapped Use Case(s) & Folders | Diagram Location | Specification & Artifact Location | Coverage Status & Verification Criteria |
|---|---|---|---|---|
| **FR-01: Authentication & Account Management** (F01) | `F01_Authentication/`<br>`UC-001_Login`, `UC-002_Logout` | Section 4.1 (Workflow 1) | `D_Use_Case_Specifications/F01_Authentication/` (Assigned: Le Duy Tai) | **Covered (100%)**: Enforces secure sign-in, token validation, inactive account blocking, scoped profile management, and audit trails. |
| **FR-02: Team & Assignment Management** (F02) | `F02_Team_Management/`<br>`UC-003_Update_Profile`, `UC-004_Create_Staff` | Section 4.1 (Workflow 1) | `D_Use_Case_Specifications/F02_Team_Management/` (Assigned: Le Duy Tai) | **Covered (100%)**: Supports team organization, manager-scoped lead allocation, counselor workload balancing, and cross-team admin transfer. |
| **FR-03: Lead Management & Bulk Intake** (F03) | `F03_Lead_Management/`<br>`UC-001_Create_Lead`, `UC-002_Import_Leads` | Section 4.3 (Workflow 3) | `E_Implementation/` (Assigned: Lam Tuan Khanh / Spec Kit) | **Covered (100%)**: Standardized lead entry, CSV/Excel import with formula checks, Vietnamese phone normalization (+84), duplicate warnings, and batch previews. |
| **FR-04: Admission Pipeline Management** (F04) | **`F04/`**<br>• `UC-001_Pipeline_Transition`<br>• `UC-002_Trial_Result`<br>• `UC-003_View_Pipeline_History` | Section 4.4 (Workflow 4) | `D_Use_Case_Specifications/F04/` (Assigned: **Phan Le Thanh Nhan**) | **Covered (100%)**: Enforces six fixed stages, controlled state progression, mandatory Lost reasons, placement/trial assessment outcomes, and immutable chronological stage history. |
| **FR-05: Course Catalog & Intake Management** (F05) | **`F05/`**<br>• `UC-001_Course_Catalog`<br>• `UC-002_Intake_Management`<br>• `UC-003_Search_Course`<br>• `UC-004_Course_Suggestion` | Section 4.2 (Workflow 2) | `D_Use_Case_Specifications/F05/` (Assigned: **Phan Le Thanh Nhan**) | **Covered (100%)**: Centralized course programs and curriculum, class intake dates and capacity limits, real-time seat availability searches, and explainable rule-based course recommendations. |
| **FR-06: Activity & Follow-up Task Management** (F06) | **`F06/`**<br>• **`UC-001_Log_Lead_Interaction`**<br>• **`UC-002_Manage_Follow_Up_Tasks`**<br>• **`UC-003_Schedule_Placement_and_Trial`** | Section 4.4 (Workflow 4) | `D_Use_Case_Specifications/F06/` (Assigned: **Nguyen Quang Huy**) | **Covered (100%)**: Unified interaction timeline, call notes, follow-up deadlines, overdue tracking, and non-overlapping appointment calendars (`DEC-09`). |
| **FR-07: Student Enrollment & Class Registration** (F07) | **`F07/`**<br>• **`UC-001_Convert_Lead_To_Student`**<br>• **`UC-002_Enroll_Class_Intake`**<br>• **`UC-003_Cancel_Class_Registration`** | Section 4.5 (Workflow 5) | `D_Use_Case_Specifications/F07/` (Assigned: **Nguyen Quang Huy**) | **Covered (100%)**: Atomic conversion of Enrolled leads into student profiles, guardian linkage, duplicate prevention, and seat allocation (`DEC-05`, `DEC-06`). |
| **FR-08: Admissions Dashboard & Reporting** (F08) | `F08_Dashboard_Reporting/`<br>`UC-001_Admissions_Dashboard` | Section 4.5 (Workflow 5) | `D_Use_Case_Specifications/F08_Dashboard_Reporting/` (Assigned: Tran Ngoc Truc Ly) | **Covered (100%)**: Role-scoped metrics (counselor conversion rates, stage snapshots, intake capacity occupancy, Lost reason distributions). |
| **FR-09: AI Email Draft Assistant** (F09) | `F09_AI_Email_Draft_Assistant/`<br>`UC-002_Generate_AI_Draft` | Section 4.6 (Workflow 6) | `D_Use_Case_Specifications/F09_AI_Email_Draft_Assistant/` (Assigned: Tran Ngoc Truc Ly) | **Covered (100%)**: 4 supported draft purposes (consultation, follow-up, appointment confirmation, trial reminder) with human-in-the-loop review (`DEC-12`). |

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
1. **`Staff Authentication` as Common Precondition**: All protected use cases include authentication. The backend validates JWT bearer tokens, checks account active status, and binds permissions before executing any business logic.
2. **`Check Seat Capacity` in `Enroll Class Intake`**: Registering a student requires verifying that the target class intake has remaining available capacity ($\text{occupancy} < \text{capacity}$). If full, the registration is rejected.
3. **`F06 / UC-001 (Lead Timeline)` in `AI Email Drafts`**: AI draft generation includes authorized lead consultation notes to synthesize contextual emails.

### 6.3 Key `<<extend>>` Conditions
1. **`F06 / UC-003 (Schedule Trial)` extending `F04 (Pipeline Transition)`**: When a lead reaches the `Trial` stage, the counselor may schedule a placement test or trial class.
2. **Overdue Task Rescheduling extending `F06 / UC-002`**: When $\text{deadline} < \text{now}$ and the task is pending, the system triggers an overdue warning allowing the counselor to reschedule or mark complete.
3. **`F07 / UC-003 (Cancel Registration)` extending `F07 / UC-002`**: When an Admin or Manager cancels an active student registration, the system requires a mandatory cancellation reason, releasing 1 seat back to the intake.

---

## 7. References
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Nexus CRM Vision Document (v1.0 / PA2)**: `docs/management/PAs/PA2/02-Vision-Document.md` (Features F01–F09, Needs N01–N09, Position Statements).
2. **Nexus CRM Backend Requirements & Invariants**: `docs/backend/REQUIREMENTS.md` (Approved Decisions DEC-01 to DEC-12, Functional Groups G1–G9).
3. **Backend API Contract Specification**: `src/specs/002-backend-api-contract/spec.md` (REST schema, error codes, and permission invariants).
4. **Use Case Specifications (Part D)**:
   - `D_Use_Case_Specifications/F04/` (UC-001, UC-002, UC-003, Phan Le Thanh Nhan).
   - `D_Use_Case_Specifications/F05/` (UC-001, UC-002, UC-003, UC-004, Phan Le Thanh Nhan).
   - `D_Use_Case_Specifications/F06/` (UC-001, UC-002, UC-003, Nguyen Quang Huy).
   - `D_Use_Case_Specifications/F07/` (UC-001, UC-002, UC-003, Nguyen Quang Huy).
5. **PA3 Assignment Specification & Rubrics**: HCMUS CS300 / CSC13002 Introduction to Software Engineering (PA3 Guidelines, Group 07 Task Distribution).
