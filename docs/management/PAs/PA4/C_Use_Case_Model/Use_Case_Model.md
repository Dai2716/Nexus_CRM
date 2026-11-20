# Use-Case Model — Nexus CRM (PA4 Baseline)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

## 1. Purpose and scope
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

This document describes the user-visible use-case model for **Nexus CRM** for **Sprint 4 / PA4**, based on the locked Vision PA3 v1.5 baseline and team agreements. 

In PA4, the primary implementation and architecture focus centers on two end-to-end functional groups:
1. **F06 — Activity & Task Management:** Recording lead consultation touchpoints, managing follow-up tasks with dynamic overdue detection (`todo` and deadline passed), and scheduling placement/trial test appointments.
2. **F07 — Student & Enrollment Management:** Converting qualified leads into student records with linked guardians, enrolling students into specific class intakes with live capacity validation, and processing class cancellations.

This model maintains complete consistency with previously delivered capabilities (F01 Authentication, F02 Team Management, F03 Lead Management, F04 Pipeline Management, F05 Course Management, F08 Reporting Dashboard, F09 AI Email Draft Assistant), maintaining unique feature-prefixed identifiers (`F06/UC-002`, `F07/UC-001`, etc.) and full traceability to numbered functional requirements.

## 2. Actors
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Actor ID | Actor | Goal / Interaction | Generalization / Parent |
|---|---|---|---|
| **ACT-01** | Admissions Counselor | Interacts directly with assigned prospective students, logs call/meeting interactions, manages personal follow-up tasks, schedules test appointments, and registers qualified leads into course cohorts within personal ownership scope (`O`). | N/A |
| **ACT-02** | Admissions Manager | Supervises counseling teams, oversees pipeline progression, monitors team workload, creates follow-up tasks for counselors, and possesses exclusive authority to cancel class registrations and reopen closed leads within team management scope (`T`). | Inherits all `ACT-01` capabilities |
| **ACT-03** | AI Service | External automated service providing natural language email drafting assistance (F09). | N/A |
| **ACT-04** | Guest | Prospective staff member registering an initial account via public self-registration (F01). | N/A |

> **Architectural Invariant:** In accordance with course decisions and the pure two-role hierarchy, the `System Admin` role is completely abolished. All administrative capabilities (catalog definition, team creation, cross-team visibility, registration cancellation) are governed strictly by Admissions Managers (`ACT-02`).

```mermaid
classDiagram
    class Guest["Guest (ACT-04)"] {
        +Public Self-Registration
    }
    class AdmissionsCounselor["Admissions Counselor (ACT-01)"] {
        +Manage Assigned Leads
        +Log Interactions & Activity
        +Manage Follow-up Tasks (UC-002)
        +Schedule Placement / Trial (UC-003)
        +Convert Lead to Student (UC-001)
        +Enroll Student in Intake (UC-002)
    }
    class AdmissionsManager["Admissions Manager (ACT-02)"] {
        +Oversee Team Workload
        +Assign / Reassign Leads
        +Cancel Class Registration (UC-003)
        +Manage Course Catalog & Quotas
    }
    AdmissionsCounselor <|-- AdmissionsManager : inherits capabilities
```

## 3. Use-Case Inventory
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Use-Case ID | Use-Case Name | Primary Actor | Feature Group | Implementation Milestone |
|---|---|---|---|---|
| **F01/UC-001** | Public Self-Register | Guest | F01 — Authentication | Baseline (PA2/PA3) |
| **F01/UC-002** | Log In | Counselor, Manager | F01 — Authentication | Baseline (PA2/PA3) |
| **F01/UC-003** | Log Out | Counselor, Manager | F01 — Authentication | Baseline (PA2/PA3) |
| **F01/UC-004** | Update Personal Profile | Counselor, Manager | F01 — Authentication | Baseline (PA2/PA3) |
| **F01/UC-005** | Manage Staff Account | Manager | F01 — Authentication | Baseline (PA2/PA3) |
| **F02/UC-001** | Manage Teams | Manager | F02 — Team Management | Baseline (PA2/PA3) |
| **F02/UC-004** | View Workload | Counselor, Manager | F02 — Team Management | Baseline (PA2/PA3) |
| **F03/UC-001** | Create Lead | Counselor, Manager | F03 — Lead Management | Implemented (PA3) |
| **F03/UC-002** | View Lead List | Counselor, Manager | F03 — Lead Management | Implemented (PA3) |
| **F03/UC-003** | View Lead Detail | Counselor, Manager | F03 — Lead Management | Implemented (PA3) |
| **F03/UC-004** | Edit Lead | Counselor, Manager | F03 — Lead Management | Implemented (PA3) |
| **F03/UC-006** | Archive Lead | Manager | F03 — Lead Management | Implemented (PA3) |
| **F03/UC-007** | Quick Search Lead | Counselor, Manager | F03 — Lead Management | Implemented (PA3) |
| **F03/UC-008** | Assign / Reassign Leads | Manager | F03 — Lead Management | Implemented (PA3) |
| **F04/UC-001** | Pipeline Stage Transitions | Counselor, Manager | F04 — Pipeline Management | Baseline / Implemented (PA3) |
| **F04/UC-002** | Record Placement / Trial Results | Counselor, Manager | F04 — Pipeline Management | Target PA4/PA5 |
| **F04/UC-003** | View Pipeline History | Counselor, Manager | F04 — Pipeline Management | Implemented (PA3) |
| **F05/UC-001** | Course Catalog Management | Manager | F05 — Course Management | Implemented (PA3) |
| **F05/UC-002** | Intake Management | Manager | F05 — Course Management | Implemented (PA3) |
| **F05/UC-003** | Search Courses and Check Seat Capacity | Counselor, Manager | F05 — Course Management | Implemented (PA3) |
| **F05/UC-004** | Generate Course Suggestions | Counselor, Manager | F05 — Course Management | Target PA4/PA5 |
| **F06/UC-001** | Record Lead Interaction | Counselor, Manager | F06 — Activity & Tasks | **Target PA4 (G2)** |
| **F06/UC-002** | Manage Follow-up Tasks | Counselor, Manager | F06 — Activity & Tasks | **Target PA4 (M1 Owner)** |
| **F06/UC-003** | Schedule Placement / Trial Appointment | Counselor, Manager | F06 — Activity & Tasks | **Target PA4 (G2)** |
| **F07/UC-001** | Convert Lead to Student & Link Guardian | Counselor, Manager | F07 — Enrollment | **Target PA4 (G2)** |
| **F07/UC-002** | Enroll in Class Intake & Check Capacity | Counselor, Manager | F07 — Enrollment | **Target PA4 (G2)** |
| **F07/UC-003** | Cancel Class Registration | Manager | F07 — Enrollment | **Target PA4 (G2)** |
| **F08/UC-001** | View Admissions Dashboard & Reports | Counselor, Manager | F08 — Reporting | Target PA5 |
| **F09/UC-002** | Generate AI Email Draft | Counselor, Manager | F09 — AI Assistant | Target PA5 |

## 4. Use-Case Diagrams & Behavioral Workflows
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

### 4.1 Feature Group F06: Activity & Task Management Workflow
This workflow shows the operational lifecycle of interacting with prospective students, scheduling appointments, and managing follow-up actions.

```mermaid
flowchart TD
    Counselor(["Admissions Counselor (ACT-01)"])
    Manager(["Admissions Manager (ACT-02)"])

    subgraph F06["Feature F06: Activity & Task Management"]
        UC001["UC-001: Log Interaction & View Timeline"]
        UC002["UC-002: Manage Follow-up Tasks (M1 Owner)"]
        UC003["UC-003: Schedule Placement / Trial"]
        OverdueCheck{"Deadline < Now and Status == 'todo'?"}
        Alert["Flag Overdue (Red Banner)"]
        Reschedule["Reschedule Deadline"]
        CompleteTask["Mark as Done with Outcome"]
    end

    Counselor --> UC001
    Counselor --> UC002
    Counselor --> UC003
    Manager -.->|Delegate Task to Counselor| UC002

    UC002 --> OverdueCheck
    OverdueCheck -- Yes --> Alert
    Alert --> Reschedule
    Alert --> CompleteTask
    OverdueCheck -- No --> CompleteTask
    UC001 -.->|Appends to| Timeline[("Lead Activity Timeline")]
    UC003 -.->|Creates reminder task| UC002
```

### 4.2 Feature Group F07: Student & Enrollment Management Workflow
This workflow represents the transition from prospective inquiry to confirmed class placement.

```mermaid
flowchart TD
    Counselor(["Admissions Counselor (ACT-01)"])
    Manager(["Admissions Manager (ACT-02)"])

    subgraph F07["Feature F07: Student & Enrollment Management"]
        UC001["UC-001: Convert Lead to Student & Link Guardian"]
        UC002["UC-002: Enroll in Class Intake"]
        UC003["UC-003: Cancel Class Registration (Manager Exclusive)"]
        CapacityCheck{"Seat Capacity Available?"}
        LockSeat["Atomically Allocate Seat & Issue Student ID"]
        RejectHold["Reject Enrollment & Display Waitlist / Full"]
        ReleaseSeat["Release Seat Count & Mark Registration Cancelled"]
    end

    Counselor --> UC001
    Counselor --> UC002
    Manager --> UC003

    UC001 -->|Qualified Lead| UC002
    UC002 --> CapacityCheck
    CapacityCheck -- Yes --> LockSeat
    CapacityCheck -- No --> RejectHold
    UC003 --> ReleaseSeat
```

## 5. Traceability Matrix (Requirements to Use Cases)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Functional Requirement (FR) | Description | Mapped Use Case(s) | PA4 Delivery Status |
|---|---|---|---|
| **FR-001** | Lead creation and manual intake with required fields | F03/UC-001 | Verified in PA3 |
| **FR-002** | Privacy-safe duplicate lead detection on phone/email | F03/UC-001 | Verified in PA3 |
| **FR-003** | Lead editing within scope; stage/counselor excluded | F03/UC-004 | Verified in PA3 |
| **FR-004** | Role-based data scoping (Counselor: `O`, Manager: `T`) | All Use Cases | Enforced in Backend Middleware |
| **FR-005** | Lead list view with active/archived filters | F03/UC-002 | Verified in PA3 |
| **FR-006** | Lead detail view with contextual timeline and tabs | F03/UC-003 | Verified in PA3 |
| **FR-007** | Real-time quick search by name, phone, or email | F03/UC-007 | Verified in PA3 |
| **FR-010** | Six predefined pipeline stages; mandatory Lost reason | F04/UC-001 | Verified in PA3 |
| **FR-011** | Immutable stage transition history recording | F04/UC-003 | Verified in PA3 |
| **FR-012** | Soft-delete lead archiving; excluded from active list | F03/UC-006 | Verified in PA3 |
| **FR-013** | Manual lead assignment within manager's team | F03/UC-008 | Verified in PA3 |
| **FR-014** | Bulk lead assignment up to 50 leads with history note | F03/UC-008 | Verified in PA3 |
| **FR-015** | Atomic transfer of open tasks and future appointments | F03/UC-008, F06/UC-002 | Verified in PA3 |
| **FR-016** | Transactional audit logging of security and data mutations | All Use Cases | Enforced in Backend |
| **FR-018** | Public self-registration selecting Counselor or Manager | F01/UC-001 | Baseline (PA2/PA3) |
| **FR-019** | Contextual AI email draft generation and manual copy | F09/UC-002 | Target PA5 |
| **FR-020** | User login and session issuance | F01/UC-002 | Baseline (PA2/PA3) |
| **FR-021** | User logout and session invalidation | F01/UC-003 | Baseline (PA2/PA3) |
| **FR-022** | Self-management of personal profile (phone/name) | F01/UC-004 | Baseline (PA2/PA3) |
| **FR-023** | Manager administration of staff accounts and status | F01/UC-005 | Baseline (PA2/PA3) |
| **FR-024** | Team creation, assignment, and disbandment | F02/UC-001 | Baseline (PA2/PA3) |
| **FR-025** | Workload metrics viewing (personal vs team) | F02/UC-004 | Baseline (PA2/PA3) |
| **FR-026** | Record placement test and trial class evaluation scores | F04/UC-002 | Target PA5 |
| **FR-027** | Chronological pipeline transition audit view | F04/UC-003 | Verified in PA3 |
| **FR-028** | Course catalog management (Manager write, Counselor read) | F05/UC-001 | Verified in PA3 |
| **FR-029** | Class intake scheduling and quota allocation | F05/UC-002 | Verified in PA3 |
| **FR-030** | Real-time course search and seat availability check | F05/UC-003 | Verified in PA3 |
| **FR-031** | Deterministic rule-based course recommendations | F05/UC-004 | Target PA5 |
| **FR-032** | Log lead interaction (Call, Meeting, Note) on timeline | F06/UC-001 | **PA4 Sprint Goal (G2)** |
| **FR-033** | Create and manage follow-up tasks with dynamic overdue flag | **F06/UC-002** | **PA4 Sprint Goal (M1 Owner)** |
| **FR-034** | Schedule placement/trial tests with conflict checking | F06/UC-003 | **PA4 Sprint Goal (G2)** |
| **FR-035** | Convert qualified lead to student and link guardian profile | F07/UC-001 | **PA4 Sprint Goal (G2)** |
| **FR-036** | Enroll student in intake with atomic capacity decrement | F07/UC-002 | **PA4 Sprint Goal (G2)** |
| **FR-037** | Manager cancellation of registration and seat release | F07/UC-003 | **PA4 Sprint Goal (G2)** |
| **FR-038** | View admissions dashboard metrics and conversion rates | F08/UC-001 | Target PA5 |

## 6. Approved Architectural Invariants (`DEC-01` to `DEC-12`)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

1. **Role Hierarchy (`DEC-01`):** Absolute elimination of System Admin. All administrative actions belong to Admissions Manager (`ACT-02`).
2. **Access Scoping (`DEC-02`):** Counselors only see assigned records (`O`); Managers see all records within their managed team (`T`).
3. **Pipeline Invariants (`DEC-04`):** Fixed 6 stages (`New`, `Contacted`, `Consulting`, `Trial`, `Enrolled`, `Lost`). `Lost` requires a mandatory reason. Reopening `Lost` leads back to `New` is restricted to Managers only.
4. **Task Overdue Definition (`DEC-09`):** A task is classified as Overdue if and only if its database status is `todo` AND its `due_at < now()`. Tasks in `doing`, `done`, `closed`, or `cancelled` are never overdue. The `Overdue` label is a derived display calculation; it does not overwrite the lifecycle status in storage.
5. **Atomic Capacity Reservation (`DEC-10`):** Intake enrollment (F07/UC-002) and cancellation (F07/UC-003) execute under serializable database transactions to guarantee no cohort exceeds capacity.
