# Use-Case Model
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

## 1. Purpose and scope
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

This model inventories the nine active F01 and F02 use cases currently specified for Nexus_CRM PA3. Feature-level traceability is recorded below. Detailed FR-IDs remain pending because the PA3 Vision Document is still an unfilled template; no FR-IDs are invented here. Use cases in `_Archive/` are superseded and excluded from active numbering.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Actor ID | Actor | Description / goal | Parent actor, if generalized |
|---|---|---|---|
| ACT-01 | Guest | Public visitor who registers for an account and selects an initial role. | N/A |
| ACT-02 | Manager | Authenticated user who manages teams and staff permissions, assigns/reassigns Leads, and reviews workload within authorized scope. | N/A |
| ACT-03 | Counselor | Authenticated user who manages permitted personal information and reviews personal workload and assigned Leads. | N/A |

## 3. Use-case inventory
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Use-case ID | Use case | Primary actor(s) | Related feature / FR IDs | Workflow / priority |
|---|---|---|---|---|
| F01/UC-001 | Register | Guest | F01; detailed FR-ID pending PA3 Vision | Public registration; high |
| F01/UC-002 | Login | Manager, Counselor | F01; detailed FR-ID pending PA3 Vision | Authentication and lockout; high |
| F01/UC-003 | Logout | Manager, Counselor | F01; detailed FR-ID pending PA3 Vision | End authenticated session; high |
| F01/UC-004 | Update Personal Profile | Manager, Counselor | F01; detailed FR-ID pending PA3 Vision | Self-service profile maintenance; medium |
| F01/UC-005 | Edit Staff Account | Manager | F01; detailed FR-ID pending PA3 Vision | Change Counselor role/access, team membership, or status; high |
| F02/UC-001 | Manage Teams | Manager | F02; detailed FR-ID pending PA3 Vision | Create, edit, and disband teams; high |
| F02/UC-002 | Assign Lead | Manager | F02; detailed FR-ID pending PA3 Vision | Manually assign queued, unassigned Leads; high |
| F02/UC-003 | Reassign Lead | Manager | F02; F06 activity/task data; detailed FR-IDs pending PA3 Vision | Transfer an assigned Lead and handle related records; high |
| F02/UC-004 | View Workload | Manager, Counselor | F02; F03 Lead and F06 Task data; detailed FR-IDs pending PA3 Vision | Current team/personal and final pre-disband snapshots; medium |

## 4. Use-case diagrams
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The diagrams show actor participation. Dashed associations are not asserted as UML `include` or `extend`; cross-use-case handoffs are documented in Section 6 and in the specifications.

### 4.1 F01 — Authentication and Account Management
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

```mermaid
flowchart LR
    Guest["Guest"]
    Manager["Manager"]
    Counselor["Counselor"]
    Register(["F01/UC-001 Register"])
    Login(["F01/UC-002 Login"])
    Logout(["F01/UC-003 Logout"])
    Profile(["F01/UC-004 Update Personal Profile"])
    Staff(["F01/UC-005 Edit Staff Account"])
    Guest --- Register
    Manager --- Login
    Counselor --- Login
    Manager --- Logout
    Counselor --- Logout
    Manager --- Profile
    Counselor --- Profile
    Manager --- Staff
```

### 4.2 F02 — Team and Assignment Management
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

```mermaid
flowchart LR
    Manager["Manager"]
    Counselor["Counselor"]
    Teams(["F02/UC-001 Manage Teams"])
    Assign(["F02/UC-002 Assign Lead"])
    Reassign(["F02/UC-003 Reassign Lead"])
    Workload(["F02/UC-004 View Workload"])
    Manager --- Teams
    Manager --- Assign
    Manager --- Reassign
    Manager --- Workload
    Counselor --- Workload
```

## 5. Functional-requirement coverage
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Feature / requirement ID | Use-case ID(s) | Diagram / specification location | Coverage status / gap |
|---|---|---|---|
| F01 — Authentication & Account Management | F01/UC-001–UC-005 | Section 4.1; F01 specifications | Feature-level coverage present. Detailed FR-IDs and acceptance criteria must be added when PA3 Vision is completed. |
| F02 — Team & Assignment Management | F02/UC-001–UC-004 | Section 4.2; F02 specifications | Feature-level coverage present. Detailed FR-IDs and acceptance criteria must be added when PA3 Vision is completed. |
| F03 — Lead Management (related data) | F02/UC-002–UC-004 | F02 specifications, Sections 9 | Related data dependency only; full F03 use cases are outside this model's current scope. |
| F06 — Activity & Task Management (related data) | F02/UC-001, UC-003, UC-004 | F02 specifications, Sections 8–9 | Related task/appointment behavior and data dependency only; full F06 use cases are outside this model's current scope. |

## 6. Relationship notes and business rules
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- Registration is an independent workflow; successful registration redirects to Login.
- Logout, profile update, and staff-account editing are separate use cases; this model does not assert formal `include` or `extend` relationships.
- F02/UC-002 handles a Lead with no assigned Counselor. Unassigned Leads remain in the Manager's queue until manually assigned; automatic distribution is not used.
- F02/UC-003 handles a Lead with an existing Counselor assignment. It is separate from initial assignment.
- F02/UC-001 disbandment captures the final workload snapshot before processing changes and applies the disbandment atomically.
- F02/UC-004 is read-only. Workload inputs come from F03 Lead and F06 task/appointment data.
- Managers and Counselors are distinct actors with role- and scope-based authorization; no actor generalization is asserted.

## 7. References
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- PA3 Vision Document: `../B_Vision/Vision_Document.md` (template not yet populated; detailed FR traceability pending).
- PA2 Vision Document: `../PA2/02-Vision-Document.md` (historical baseline; PA3 decisions supersede conflicting registration/account-scope statements).
- Active specifications: `../D_Use_Case_Specifications/F01/` and `../D_Use_Case_Specifications/F02/`.
