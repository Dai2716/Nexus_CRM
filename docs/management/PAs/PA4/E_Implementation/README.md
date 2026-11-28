# PA4 Part E — Implementation Evidence Index

## 1. Purpose and scope

This index lists implementation and verification artifacts in the repository and identifies executed evidence, demo/runbook material, and remaining submission evidence.

## 2. F06 — Activity and Task Management

| Use case | Artifact | Evidence status |
|---|---|---|
| F06/UC-002 — Manage Follow-up Tasks | [Vietnamese demo script](F06_UC002_Demo_Script_VI.md) | Demo narration/runbook for the implemented task feature. The canonical feature artifacts are in [`src/specs/007-pa4-follow-up-tasks/`](../../../../../src/specs/007-pa4-follow-up-tasks/spec.md). |
| F06/UC-003 — Schedule Placement / Trial Appointment | [Implementation and verification record](F06_UC003_Implementation_Record.md) | Focused API acceptance passed 2/2. The integrated run passed 53/53 integration tests, 13/13 unit tests, and the frontend build. |
| F06/UC-003 — Schedule Placement / Trial Appointment | [Manual UI test guide (Vietnamese)](F06_UC003_UI_Test_Guide_VI.md) | Click-by-click checks for language switching, dialog cancel, scheduling, interval rejection, conflict feedback, reminder, timeline, and calendar. Browser UI acceptance completed per team confirmation. Integrated evidence records passing scheduling and pre-submit dialog cancellation. |

## 3. Canonical verification sources

- F06/UC-003's detailed runtime evidence and environment are in [Spec Kit 006 verification](../../../../../src/specs/006-pa3-lead-management/verification.md). The `006` folder is the existing Lead Management artifact set; F06/UC-003 is separately traced there under FR-034/DEC-09.
- F06/UC-002's implementation details and test outcomes remain in [`src/specs/007-pa4-follow-up-tasks/`](../../../../../src/specs/007-pa4-follow-up-tasks/spec.md).
- Team work allocation and sprint status are in [Weekly Reports](../F_Reports/Weekly_Reports.md); changes from PA3 are in [Changes.md](../Changes.md); Codex use for this workstream is in the PA4 [AI Usage Report](../F_Reports/AI_Usage_Report.md).

## 4. Evidence still to attach or complete

- Attach prototype consistency review evidence, the video/demo URL and final team sign-off where required by the PA4 submission checklist. Do not infer these artifacts from code or API tests.
