# Changes from PA3 — PA4
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

## PA4 baseline confirmation
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

Le Duy Tai approved PA3 Vision v1.5 (historical reference outside the PA4 package) as the PA4 baseline on 2026-11-13. The PA4 implementation scope is F06 Activity & Task Management and F07 Student & Enrollment Management. Sections A and B record the PA4 decisions for FR-018, FR-023 and FR-024.

## A. Role and architecture clarification
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| PA3 baseline | PA4 change | Reason / decision | Updated location |
|---|---|---|---|
| The PA3 role baseline lists Manager and Counselor and excludes the legacy Administrator role. | Retain Administrator (`admin`) in the PA4 system alongside Manager (`manager`) and Counselor (`counselor`). Describe the Administrator as responsible for staff/team administration and audit-log access, consistent with the current implementation. | Group 07 confirmed on 2026-11-28 that PA4 retains the Administrator role. PA3 Vision v1.5 remains unchanged. | `B_Architecture/Architecture_Document.md`, Sections 1.1 and 2; check role descriptions in the remaining architecture sections for consistency. |

## B. Use Case Model and follow-up tasks (change note from Phan Le Thanh Nhan, 2026-11-27)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| PA3 baseline | PA4 change | Reason / decision | Updated location |
|---|---|---|---|
| Actors: Staff User, Counselor, Manager, AI email service, Guest. | Added ACT-05 Administrator (specializes Staff User). | Follows Section A. | `A_Revised_Use_Case_Specifications/Use_Case_Model.md`, Section 2 and diagrams 4.1, 4.2. |
| F01/UC-005 Edit Staff Account and F02/UC-001 Manage Counseling Teams have Manager as the primary actor (Vision FR-023, FR-024). | Administrator can create, rename and delete team records and update staff team membership. Manager can view teams, review workload and assign Leads within the applicable scope. The FR-024 disband workflow, including the workload snapshot and task and appointment handling, remains unimplemented. | The organization needs an Administrator to manage multiple staff accounts and teams. Group 07 confirmed this PA4 role assignment on 2026-11-28. The PA3 Vision remains unchanged. | `Use_Case_Model.md`, Sections 2, 3, 4.1, 4.2, 5, 6, 8. |
| PA3 Vision FR-018 and F01/UC-001 define public self-registration. | Public self-registration is not implemented or delivered in PA4; accounts are created by an Administrator. | Group 07 confirmed on 2026-11-28 that public registration is not part of the PA4 delivery. FR-018 remains in the PA3 Vision baseline. | `Use_Case_Model.md`, Sections 1, 2, 3, 5, 6, 7, 8. |
| F06/UC-002 task cancel (`DELETE /api/tasks/:id`) was not specified. | Cancel is a soft status change limited to the caller's scope, blocked for `done`/`cancelled`/`closed` tasks, and audited. Task owner must be an active Counselor. | Fixes a scope gap found in review: any staff member could cancel any task in the organization. | `src/specs/007-pa4-follow-up-tasks/contracts/tasks-api.md`, `task.service.js`. |

## C. F06/UC-003 implementation and traceability update (2026-11-27)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Section C was drafted by Lam Tuan Khanh with Codex assistance; original PA4 ownership and reviewer metadata above remain unchanged.

| PA4 baseline | PA4 update | Evidence / verification | Updated location |
|---|---|---|---|
| FR-034 maps to F06/UC-003, “Schedule Placement / Trial Appointment,” with behavior defined by DEC-09 and the [revised Part A use-case specification](A_Revised_Use_Case_Specifications/F06/UC-003_Schedule_Placement_and_Trial.md). | Implemented scheduling from Lead detail and a Counselor/Manager appointment calendar. The service checks active Lead stage and scope, enforces Counselor self/same-team and Manager explicit same-team proctor rules, rejects invalid/overlapping intervals, and writes the appointment, call reminder, timeline activity, and audit row atomically. | Commit `2c33f38`; focused API acceptance 2/2 and integration suite 43/43 on disposable PostgreSQL 16. Unit suite was 12/13 due to an unrelated server-shutdown test. Scheduling and pre-submit dialog cancellation passed on the merged app; timezone display was confirmed at Scrum Meeting 3 (2026-11-28). See [implementation record](E_Implementation/F06_UC003_Implementation_Record.md) and [006 verification](E_Implementation/Source_Code/src/specs/006-pa3-lead-management/verification.md). | Use Case Model; Architecture Document; `src/specs/006-pa3-lead-management/`; backend/frontend appointment modules. |
| PA4 UC-002 uses migration `0010_follow_up_tasks.sql`. | Appointment schema extension is migration `0011_schedule_placement_trial.sql`; this avoids duplicate version 0010. | Migration replay and integration suite passed 43/43 before current merge. | `src/backend/src/db/migrations/0011_schedule_placement_trial.sql`; 006 plan, data model, quickstart. |
| F03/UC-003 means View Lead Detail. | F06/UC-003 means appointment scheduling. Spec Kit feature 006 remains the artifact set for the eight UC-LM journeys plus the separately traced FR-034 extension. | The 006 spec, plan, tasks and verification identify F06/UC-003 and FR-034 explicitly. | Use Case Model Sections 1, 3, 5 and 8; `src/specs/006-pa3-lead-management/`. |

The [manual browser guide](E_Implementation/F06_UC003_UI_Test_Guide_VI.md) lists the UI checks. The [Weekly Report](F_Reports/Weekly_Reports.md#integrated-build-verification) records the reported results.

## D. Part A revisions by document
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The Part A index compares the six use cases delivered in PA4 with their PA3 specifications. Revised files reflect confirmed project decisions and repository evidence. A TA feedback record was unavailable in the repository, so the table does not claim resolution of specific TA comments.

| Revised document | Change from PA3 |
|---|---|
| [Use-Case Model](A_Revised_Use_Case_Specifications/Use_Case_Model.md) | Added the Administrator actor, updated FR-018/023/024 delivery status, and aligned F06/UC-003 and F07/UC-001 with the integrated verification record. |
| [F06/UC-001 Log Lead Interaction](A_Revised_Use_Case_Specifications/F06/UC-001_Log_Lead_Interaction.md) | Clarified newest-first ordering, summary validation and append-only activity persistence with an atomic audit event. |
| [F06/UC-002 Manage Follow-up Tasks](A_Revised_Use_Case_Specifications/F06/UC-002_Manage_Follow_Up_Tasks.md) | Added the active Counselor owner rule and scoped soft cancellation. Recorded the gap between the required time zone and current browser-local task timestamps. |
| [F06/UC-003 Schedule Placement and Trial](A_Revised_Use_Case_Specifications/F06/UC-003_Schedule_Placement_and_Trial.md) | Specified eligible stages and proctors, overlap checks, atomic writes and calendar behavior. Recorded the completed browser acceptance and the documented scheduling and cancellation results. |
| [F07/UC-001 Convert Lead to Student](A_Revised_Use_Case_Specifications/F07/UC-001_Convert_Lead_To_Student.md) | Retained the approved PA4 revision covering optional Guardian reuse, stage preservation, atomic conversion and resuming enrollment after closing the dialog. |
| [F07/UC-002 Enroll in Class Intake](A_Revised_Use_Case_Specifications/F07/UC-002_Enroll_Class_Intake.md) | Updated intake eligibility and the success dialog, and recorded duplicate and capacity errors and enrollment of an already Enrolled Lead. |
| [F07/UC-003 Cancel Class Registration](A_Revised_Use_Case_Specifications/F07/UC-003_Cancel_Class_Registration.md) | Clarified organization scope, Manager-only cancellation, cancellation metadata and the response to repeat cancellation. |
