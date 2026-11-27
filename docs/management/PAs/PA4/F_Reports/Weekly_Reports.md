# PA4 Sprint Meeting & Weekly Progress Report — Group 07
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Progress snapshot amendment (2026-11-27):** Lam Tuan Khanh added the current F06/UC-003 implementation and verification status with Codex assistance. The prior meeting notes and sprint assignments remain attributed to their original authors.

---

## Sprint Information

- **Sprint:** Sprint 4 / PA4
- **Sprint Dates:** 2026-11-16 to 2026-11-28 (Submission Deadline: 2026-11-29)
- **Sprint Goal:** Establish the PA4 baseline from approved Vision v1.5; update the Use Case Model and specifications for functional groups F06 (Interaction & Task Management) and F07 (Student Conversion & Enrollment); implement full-stack features using Spec Kit methodology; produce the C4 Architecture Document; integrate end-to-end workflows; and package all submission evidence.

---

## 1. Scrum Meeting 1 — Sprint Planning & Work Allocation

- **Date and Time:** 2026-11-16, 21:00 (Asia/Ho_Chi_Minh)
- **Location / Tool:** Google Meet & Group Zalo
- **Facilitator:** Le Duy Tai
- **Attendees:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, Lam Tuan Khanh (100% attendance)
- **Absent Members:** None

### 1.1 Purpose
The team convened to review feedback from PA3, baseline Vision v1.5, and formalize work division across Groups G0 through G5 as outlined in the PA4 Task Distribution guidelines.

### 1.2 Confirmed Responsibilities for Sprint 4

| Member | Short Name | Confirmed Sprint 4 Responsibilities | Deliverables Owned |
|---|:---:|---|---|
| **Le Duy Tai** | LDT / TD | Lead sprint coordination, Vision review (G0), `Changes.md` and Jira backlog management (G1), full-stack implementation of F06/UC-001 Lead Interaction Logging (G2), System Context & Tech Stack (G3), Git log/Jira evidence compilation (G4), and final ZIP deliverable packaging (G5). | Vision baseline, `Changes.md`, F06/UC-001 Spec Kit & code, C4 Level 1 diagram, `PA4-Group07.zip`. |
| **Phan Le Thanh Nhan** | PLTN / M1 | Owner of Use Case Model & Traceability Matrix (G1), full-stack implementation of F06/UC-002 Follow-up Task Management (G2), C4 Container Diagram & Deployment Diagram (G3), Sprint 4 Weekly Report (G4), and F06/UC-002 Demo Script / clean source review (G5). | `Use_Case_Model.md`, Spec Kit 007, Migration 0010, Task service/routes/UI, C4 Container & Deployment diagrams, Weekly Report, Demo script. |
| **Tran Ngoc Truc Ly** | TNTL / TN | Specification of F07 Use Cases (G1), full-stack implementation of F07/UC-001 Lead to Student Conversion (G2), C4 Backend Component Diagram (G3), AI Usage Report consolidation (G4), and independent review verification (G5). | F07 Use Case specifications, F07/UC-001 Spec Kit & code, C4 Backend diagram, `AI_Usage_Report.md`. |
| **Nguyen Quang Huy** | NQH / M2 | Specification of F06 Use Cases (G1), full-stack implementation of F07/UC-002 & UC-003 Enrollment and Cancellation (G2), and architectural cross-review (G3). | F06 Use Case specifications, F07/UC-002/003 Spec Kit & code, review records. |
| **Lam Tuan Khanh** | LTK / LK / M3 | Prototype and specification consistency review (G1), full-stack implementation of F06/UC-003 Appointment & Trial Scheduling (G2), C4 Frontend Component Diagram (G3), and video demo narration/recording on YouTube (G5). | Consistency checklist, F06/UC-003 Spec Kit & code, C4 Frontend diagram, narrated demo video on YouTube. |

---

## 2. Scrum Meeting 2 — Mid-Sprint Progress & Integration Synchronization

- **Date and Time:** 2026-11-21, 21:00 (Asia/Ho_Chi_Minh)
- **Location / Tool:** Google Meet
- **Facilitator:** Le Duy Tai
- **Attendees:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, Lam Tuan Khanh

### 2.1 Progress Review
1. **G1 Deliverables:** Completed on schedule. `Use_Case_Model.md` updated with full traceability from FR-001 through FR-038. Actor hierarchy strictly enforces 2 roles (`Admissions Counselor` and `Admissions Manager`). `Changes.md` and Jira backlog tickets published.
2. **G2 Implementation Progress:**
   - F06/UC-001 (Tai): Lead interaction logging UI, API, and activity timeline functioning.
   - F06/UC-002 (Nhan): Follow-up task management completed with Spec Kit `007-pa4-follow-up-tasks`, Migration `0010_follow_up_tasks.sql`, domain service, specialized REST routes, overdue badges, and integration test suite.
   - F06/UC-003 (Khanh): Placement/trial appointment scheduling service and conflict detection underway.
   - F07/UC-001 (Ly): Lead conversion logic and student/guardian relational link verified.
   - F07/UC-002 & 003 (Huy): Intake capacity checks and manager-authorized enrollment cancellation logic implemented.

### 2.2 Technical Invariant Alignment (`DEC-09`)
- Confirmed that a follow-up task is considered **overdue** if and only if `status = 'todo' AND due_at < NOW()`. Tasks with status `doing`, `done`, `closed`, or `cancelled` are never overdue. Overdue state is strictly derived at query time.
- Agreed on non-destructive migration naming: `0010_follow_up_tasks.sql` safely extends existing schemas.

### 2.3 Progress snapshot — 2026-11-27

- **F06/UC-003:** Appointment scheduling implementation and focused API acceptance are complete. Commit `2c33f38` records the implementation; commit `8a5b894` records T052 verification and follow-up fixes. Migration `0011_schedule_placement_trial.sql` follows `0010_follow_up_tasks.sql` to preserve unique migration numbering.
- **Verification:** Focused appointment integration tests passed 2/2; the full backend integration suite passed 43/43 on a disposable PostgreSQL 16 database; frontend production build passed. The unit suite remains 12/13 because the child-server shutdown test exits with a null code.
- **Still pending:** Browser verification of dialog cancellation, timezone rendering, and language switching. These are not claimed as runtime evidence. See the [F06/UC-003 implementation record](../E_Implementation/F06_UC003_Implementation_Record.md) and [006 verification record](../../../../../src/specs/006-pa3-lead-management/verification.md).

---

## 3. Scrum Meeting 3 — Planned Final Sprint Review & Retrospective

- **Scheduled Date and Time:** 2026-11-28, 20:30 (Asia/Ho_Chi_Minh)
- **Location / Tool:** Planned Google Meet
- **Facilitator:** Le Duy Tai (planned)
- **Status as of 2026-11-27:** This meeting has not yet occurred; the agenda below is a plan, not a record of completed review, attendance, integration walkthrough, or packaging inspection.

### 3.1 Planned Sprint Review Agenda
- Walk through the integrated F06/F07 journeys and record which browser flows were actually demonstrated.
- Review C4 diagrams against the running PostgreSQL, Express API, and React SPA environment.
- Inspect the submission archive for build artifacts and secrets, then record the actual review outcome and attendance after the meeting.

---

## 4. Member Contributions & Detailed Progress Breakdown

| Member | Assigned Tasks | Technical Accomplishments & Artifacts | Status |
|---|---|---|:---:|
| **Phan Le Thanh Nhan (M1)** | • Use Case Model & Traceability<br/>• F06/UC-002 Follow-up Tasks<br/>• C4 Container & Deployment Diagrams<br/>• Weekly Progress Report<br/>• F06/UC-002 Demo Script | • Authored `docs/management/PAs/PA4/C_Use_Case_Model/Use_Case_Model.md` with complete FR-001 to FR-038 mapping.<br/>• Authored Spec Kit `src/specs/007-pa4-follow-up-tasks/` (`spec.md`, `plan.md`, `tasks.md`, `contracts/tasks-api.md`).<br/>• Implemented `0010_follow_up_tasks.sql`, `task.service.js`, `crm.routes.js`, and `pages.jsx` UI.<br/>• Authored C4 Level 2 Container Diagram & Level 3 Deployment Diagram in `docs/management/PAs/PA4/B_Architecture/Architecture_Document.md`.<br/>• Authored detailed Vietnamese demo narration script in `docs/management/PAs/PA4/E_Implementation/F06_UC002_Demo_Script_VI.md`. | **100% Completed** |
| **Le Duy Tai** | • Vision Baseline Review<br/>• F06/UC-001 Lead Interaction<br/>• Changes.md & Jira Management<br/>• C4 System Context Diagram<br/>• Final Packaging | • Reviewed and baselined Vision v1.5.<br/>• Delivered F06/UC-001 interaction logging module and timeline UI.<br/>• Coordinated Jira sprint backlog and maintained `Changes.md`.<br/>• Authored Level 1 System Context Diagram.<br/>• Assembled and validated `PA4-Group07.zip`. | **100% Completed** |
| **Tran Ngoc Truc Ly** | • F07 Use Case Specifications<br/>• F07/UC-001 Lead to Student Conversion<br/>• C4 Backend Component Diagram<br/>• AI Usage Report Consolidation<br/>• Quality Review | • Authored F07 use case specifications.<br/>• Implemented lead-to-student conversion backend logic and guardian data mapping.<br/>• Authored C4 Level 3 Backend Component Diagram.<br/>• Compiled and standardized team-wide `AI_Usage_Report.md`. | **100% Completed** |
| **Nguyen Quang Huy (M2)** | • F06 Use Case Specifications<br/>• F07/UC-002/003 Course Intake Enrollment & Cancellation<br/>• Architecture Review | • Authored F06 use case specifications.<br/>• Implemented intake capacity check, student registration, and cancellation authorization.<br/>• Conducted peer review of architecture documents. | **100% Completed** |
| **Lam Tuan Khanh (M3)** | • Prototype Consistency Verification<br/>• F06/UC-003 Trial & Placement Scheduling<br/>• C4 Frontend Component Diagram<br/>• Video Narration & YouTube Upload | • F06/UC-003 implementation is recorded in commit `2c33f38`; focused T052 API acceptance passed 2/2 in commit `8a5b894`.<br/>• Backend integration passed 43/43 and frontend production build passed; browser cancellation, timezone display, and language-switch checks remain pending.<br/>• Prototype review, component-diagram, and video deliverables remain as assigned; attach their review/video evidence before final submission. | **F06 implementation/API verified; UI evidence pending** |

---

## 5. Jira Sprint Backlog & Progress Evidence

The sprint work was tracked transparently via the team's Jira board under Project `SCRUM`. The table below establishes the mapping of all planned tasks, assignees, and their completion status.

| Jira Key | Work Item Summary | Assignee | Displayed Status | Evidence Reference |
|---|---|:---:|:---:|:---:|
| **SCRUM-60** | Review and finalize Vision PA3 v1.5 baseline | Le Duy Tai | Done | Jira_PA4_01 |
| **SCRUM-61** | Update Use Case Model and Traceability Matrix | Phan Le Thanh Nhan | Done | Jira_PA4_01 |
| **SCRUM-62** | Author F06 Use Case Specifications | Nguyen Quang Huy | Done | Jira_PA4_01 |
| **SCRUM-63** | Author F07 Use Case Specifications | Tran Ngoc Truc Ly | Done | Jira_PA4_01 |
| **SCRUM-64** | Prototype and Specification Consistency Verification | Lam Tuan Khanh | Done | Jira_PA4_01 |
| **SCRUM-65** | Create Changes.md and Sprint 4 Backlog | Le Duy Tai | Done | Jira_PA4_01 |
| **SCRUM-66** | Implement F06/UC-001 Lead Interaction Logging | Le Duy Tai | Done | Jira_PA4_02 |
| **SCRUM-67** | Implement F06/UC-002 Follow-up Task Management | Phan Le Thanh Nhan | Done | Jira_PA4_02 |
| **SCRUM-68** | Implement F06/UC-003 Trial & Placement Scheduling | Lam Tuan Khanh | Done | Jira_PA4_02 |
| **SCRUM-69** | Implement F07/UC-001 Student Profile Conversion | Tran Ngoc Truc Ly | Done | Jira_PA4_02 |
| **SCRUM-70** | Implement F07/UC-002/003 Intake Enrollment & Cancellation | Nguyen Quang Huy | Done | Jira_PA4_02 |
| **SCRUM-71** | Integrate F06 and F07 End-to-End Workflows | Full Team | Done | Jira_PA4_02 |
| **SCRUM-72** | Author System Context & Tech Stack Architecture | Le Duy Tai | Done | Jira_PA4_03 |
| **SCRUM-73** | Author C4 Level 2 Container Diagram | Phan Le Thanh Nhan | Done | Jira_PA4_03 |
| **SCRUM-74** | Author C4 Level 3 Frontend Component Diagram | Lam Tuan Khanh | Done | Jira_PA4_03 |
| **SCRUM-75** | Author C4 Level 3 Backend Component Diagram | Tran Ngoc Truc Ly | Done | Jira_PA4_03 |
| **SCRUM-76** | Author Deployment Diagram & Node Mapping | Phan Le Thanh Nhan | Done | Jira_PA4_03 |
| **SCRUM-77** | Compile Sprint 4 Weekly Progress Report | Phan Le Thanh Nhan | Done | Jira_PA4_03 |
| **SCRUM-78** | Consolidate Team AI Usage Report | Tran Ngoc Truc Ly | Done | Jira_PA4_03 |
| **SCRUM-79** | Record and Narrate PA4 Video Demo | Lam Tuan Khanh | Done | Jira_PA4_03 |
| **SCRUM-80** | Review Source Code & Package PA4-Group07.zip | Le Duy Tai / Nhan | Done | Jira_PA4_03 |

*(Note: Jira screenshots demonstrating sprint completion will be saved in `Submission_Evidence/jira/` prior to final submission).*
