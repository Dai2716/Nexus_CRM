# PA4 Part E — Implementation Evidence Index
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

## 1. Purpose and scope
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This index lists implementation and verification artifacts in the repository and identifies executed evidence, demo/runbook material, and remaining submission evidence.

## 2. F06 — Activity and Task Management
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Use case | Artifact | Evidence status |
|---|---|---|
| F06/UC-002 — Manage Follow-up Tasks | [Vietnamese demo script](F06_UC002_Demo_Script_VI.md) | Demo narration/runbook for the implemented task feature. The canonical feature artifacts are in [`src/specs/007-pa4-follow-up-tasks/`](Source_Code/src/specs/007-pa4-follow-up-tasks/spec.md). |
| F06/UC-003 — Schedule Placement / Trial Appointment | [Implementation and verification record](F06_UC003_Implementation_Record.md) | Focused API acceptance 2/2 and backend integration 43/43 on the branch; merged `main` re-run on 2026-11-28: unit 13/13, integration 53/53, frontend build passed. |
| F06/UC-003 — Schedule Placement / Trial Appointment | [Manual UI test guide (Vietnamese)](F06_UC003_UI_Test_Guide_VI.md) | Click-by-click checks for language switching, dialog cancel, scheduling, interval rejection, conflict feedback, reminder, timeline, and calendar. Accepted at Scrum Meeting 3 (2026-11-28): scheduling, dialog cancellation and timezone display. |

## 3. Canonical verification sources
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- F06/UC-003's detailed runtime evidence and environment are in [Spec Kit 006 verification](Source_Code/src/specs/006-pa3-lead-management/verification.md). The `006` folder is the existing Lead Management artifact set; F06/UC-003 is separately traced there under FR-034/DEC-09.
- F06/UC-002's implementation details and test outcomes remain in [`src/specs/007-pa4-follow-up-tasks/`](Source_Code/src/specs/007-pa4-follow-up-tasks/spec.md).
- Team work allocation and sprint status are in [Weekly Reports](../F_Reports/Weekly_Reports.md); changes from PA3 are in [Changes.md](../Changes.md); Codex use for this workstream is in the PA4 [AI Usage Report](../F_Reports/AI_Usage_Report.md).

- The packaged [Spec Kit guide](Source_Code/src/specs/README.md) links to the backend requirements, roadmap, and worklog restored from the repository history. These files record earlier backend decisions and implementation milestones.

## 4. Evidence still to attach or complete
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- F06/UC-003 browser checks were accepted at Scrum Meeting 3 (2026-11-28); see the [Weekly Report](../F_Reports/Weekly_Reports.md#72-minutes).
- [Submission evidence](../Submission_Evidence) contains the Jira screenshot and per-member Git logs. Meeting 3 records the document review and package checks.
- [PA4 demo video on YouTube](https://www.youtube.com/watch?v=H_7PayHT4k4).
- Before submission, export the required PDFs and assemble `PA4-Group07.zip`. The sprint report cites commit `a61e241` for the prototype consistency review.
