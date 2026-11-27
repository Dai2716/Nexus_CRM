# Changes from PA3 — PA4

Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly (pending) | Edited by: Codex under user direction

## A. Role and architecture clarification

| PA3 baseline | PA4 change | Reason / decision | Updated location |
|---|---|---|---|
| The PA3 role baseline lists Manager and Counselor and excludes the legacy Administrator role. | Retain Administrator (`admin`) in the PA4 system alongside Manager (`manager`) and Counselor (`counselor`). Describe the Administrator as responsible for staff/team administration and audit-log access, consistent with the current implementation; do not grant Administrator Lead or appointment authority. | Le Duy Tai directed on 2026-11-27 that the Administrator role remain in the PA4 documentation. This is a PA4 scope/architecture clarification against the PA3 baseline; it must not be described as an abolition of the role. Reviewer confirmation is pending. | `B_Architecture/Architecture_Document.md`; `C_Use_Case_Model/Use_Case_Model.md` actor and role sections. |

## B. F06/UC-003 implementation and traceability update (2026-11-27)

Section B was drafted by Lam Tuan Khanh with Codex assistance; the existing PA4 changes record remains under its original owner/reviewer metadata above.

| PA4 baseline | PA4 update | Evidence / verification | Updated location |
|---|---|---|---|
| FR-034 maps to F06/UC-003, “Schedule Placement / Trial Appointment,” with behavior defined by DEC-09 and the Part D use-case specification. | Implemented scheduling from Lead detail and a Counselor/Manager appointment calendar. The service checks active Lead stage and scope, enforces Counselor self/same-team and Manager explicit same-team proctor rules, rejects invalid/overlapping intervals, and writes the appointment, call reminder, timeline activity, and audit row atomically. | Commit `2c33f38` (author recorded as `ltk6`); focused API acceptance 2/2 and integration suite 43/43 on disposable PostgreSQL 16. The unit suite remains 12/13 because of the unrelated server-shutdown test. Browser dialog cancellation and timezone presentation remain pending. See [implementation record](E_Implementation/F06_UC003_Implementation_Record.md) and [006 verification](../../../../src/specs/006-pa3-lead-management/verification.md). | `C_Use_Case_Model/Use_Case_Model.md`; `B_Architecture/Architecture_Document.md`; `src/specs/006-pa3-lead-management/`; backend/frontend appointment modules. |
| PA4 UC-002 already uses migration version `0010_follow_up_tasks.sql`. | Appointment schema extension is migration `0011_schedule_placement_trial.sql`; this avoids duplicate migration version 0010 and is the only current appointment migration name. | Migration replay and full integration suite passed 43/43. | `src/backend/src/db/migrations/0011_schedule_placement_trial.sql`; 006 `plan.md`, `data-model.md`, and `quickstart.md`. |
| The F06 UC number and the Spec Kit feature folder use separate identifiers. | F03/UC-003 remains View Lead Detail. F06/UC-003 is appointment scheduling. Spec Kit directory 006 remains the canonical artifact set for the eight UC-LM flows plus the separately traced FR-034 scheduling extension; no use-case was renumbered or moved to F03. | The 006 `spec.md`, `plan.md`, `tasks.md`, and `verification.md` identify the extension by F06/UC-003 and FR-034. | PA4 Use-Case Model Sections 1, 3, 5, and 8; `src/specs/006-pa3-lead-management/`. |

The manual browser guide is in [F06_UC003_UI_Test_Guide_VI.md](E_Implementation/F06_UC003_UI_Test_Guide_VI.md). Its cancellation, rendered timezone, and language-switch steps are a runbook only; they are not recorded as completed browser evidence.
