# Changes from PA3 — PA4

Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly (pending) | Edited by: Codex under user direction

## A. Role and architecture clarification

| PA3 baseline | PA4 change | Reason / decision | Updated location |
|---|---|---|---|
| The PA3 role baseline lists Manager and Counselor and excludes the legacy Administrator role. | Retain Administrator (`admin`) in the PA4 system alongside Manager (`manager`) and Counselor (`counselor`). Describe the Administrator as responsible for staff/team administration and audit-log access, consistent with the current implementation. | Le Duy Tai directed on 2026-11-27 that the Administrator role remain in the PA4 documentation. This is a PA4 scope/architecture clarification against the PA3 baseline; it must not be described as an abolition of the role. Reviewer confirmation is pending. | `B_Architecture/Architecture_Document.md`, Sections 1.1 and 2; check role descriptions in the remaining architecture sections for consistency. |

## B. Use Case Model and follow-up tasks (change note from Phan Le Thanh Nhan, 2026-11-27)

| PA3 baseline | PA4 change | Reason / decision | Updated location |
|---|---|---|---|
| Actors: Staff User, Counselor, Manager, AI email service, Guest. | Added ACT-05 Administrator (specializes Staff User). | Follows Section A. | `C_Use_Case_Model/Use_Case_Model.md`, Section 2 and diagrams 4.1, 4.2. |
| F01/UC-005 Edit Staff Account and F02/UC-001 Manage Counseling Teams have Manager as the primary actor (Vision FR-023, FR-024). | Primary actor changed to Administrator. | In the code, `POST/PATCH /api/users` and team writes require `admin`. Vision FR-023/FR-024 still name the Manager; the Vision owner (Le Duy Tai) must confirm or update them. | `Use_Case_Model.md`, Sections 3, 4.1, 4.2, 5, 8. |
| F01/UC-001 Public Self-Register (FR-018) marked as baseline. | Marked as not implemented. | The registration endpoint was removed; the auth integration test checks it is unavailable. | `Use_Case_Model.md`, Sections 3, 5, 8. |
| F06/UC-002 task cancel (`DELETE /api/tasks/:id`) was not specified. | Cancel is a soft status change limited to the caller's scope, blocked for `done`/`cancelled`/`closed` tasks, and audited. Task owner must be an active Counselor. | Fixes a scope gap found in review: any staff member could cancel any task in the organization. | `src/specs/007-pa4-follow-up-tasks/contracts/tasks-api.md`, `task.service.js`. |

## C. F06/UC-003 implementation and traceability update (2026-11-27)

Section C was drafted by Lam Tuan Khanh with Codex assistance; original PA4 ownership and reviewer metadata above remain unchanged.

| PA4 baseline | PA4 update | Evidence / verification | Updated location |
|---|---|---|---|
| FR-034 maps to F06/UC-003, “Schedule Placement / Trial Appointment,” with behavior defined by DEC-09 and the Part D use-case specification. | Implemented scheduling from Lead detail and a Counselor/Manager appointment calendar. The service checks active Lead stage and scope, enforces Counselor self/same-team and Manager explicit same-team proctor rules, rejects invalid/overlapping intervals, and writes the appointment, call reminder, timeline activity, and audit row atomically. | Commit `2c33f38`; focused API acceptance 2/2 and integration suite 43/43 on disposable PostgreSQL 16. Unit suite was 12/13 due to an unrelated server-shutdown test. Browser dialog cancellation and timezone presentation remain pending. See [implementation record](E_Implementation/F06_UC003_Implementation_Record.md) and [006 verification](../../../../src/specs/006-pa3-lead-management/verification.md). | Use Case Model; Architecture Document; `src/specs/006-pa3-lead-management/`; backend/frontend appointment modules. |
| PA4 UC-002 uses migration `0010_follow_up_tasks.sql`. | Appointment schema extension is migration `0011_schedule_placement_trial.sql`; this avoids duplicate version 0010. | Migration replay and integration suite passed 43/43 before current merge. | `src/backend/src/db/migrations/0011_schedule_placement_trial.sql`; 006 plan, data model, quickstart. |
| F03/UC-003 means View Lead Detail. | F06/UC-003 means appointment scheduling. Spec Kit feature 006 remains the artifact set for the eight UC-LM journeys plus the separately traced FR-034 extension. | The 006 spec, plan, tasks and verification identify F06/UC-003 and FR-034 explicitly. | Use Case Model Sections 1, 3, 5 and 8; `src/specs/006-pa3-lead-management/`. |

The [manual browser guide](E_Implementation/F06_UC003_UI_Test_Guide_VI.md) describes pending UI checks; it is a runbook, not evidence that those browser checks passed.
