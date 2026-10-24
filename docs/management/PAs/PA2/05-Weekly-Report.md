# Weekly Report
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Field | Value |
| --- | --- |
| Project and group | Nexus_CRM / Group 07 |
| Sprint | Sprint 2 |
| Sprint reporting period | 2026-10-12 to 2026-10-25 |
| Sprint goal | Complete and review the PA2 submission package by preparing the initial Project Plan and Vision Document, verifying the Spec Kit setup and artifacts, and documenting AI usage, sprint meetings, and supporting evidence. |
| Jira board | [SE-G07 Jira board](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1) |

## 1 Sprint Planning
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

**Date:** 2026-10-12.

**Sprint:** Sprint 2, 2026-10-12 to 2026-10-25.

**Participants:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, and Lam Tuan Khanh. All five members attended.

**Discussion:**
The team established the goals, backlog, and working agreements for Sprint 2:
- Defined the Sprint 2 Goal: Produce, review, and verify the complete PA2 submission package (Project Plan, Vision Document, Spec Kit initialization, AI Usage Report, Weekly Report, and supporting evidence).
- Decomposed the sprint workload into 14 distinct Jira tasks (SCRUM-16 to SCRUM-29) spanning FE, BE, and project coordination duties, establishing clear deliverables and due dates.
- Enforced two-pair accountability: every work item was assigned a primary author and a distinct reviewer to ensure rigorous verification before acceptance.
- Confirmed adoption of GitHub Spec Kit for upcoming spec-driven implementation and scheduled completion of the Moodle Spec Kit training course for all members.

## 2 Scrum Meetings
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### 2 1 Weekly Scrum Meeting One
**Date:** 2026-10-17.

**Participants:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, and Lam Tuan Khanh. All five members attended.

**Discussion:**
The team reviewed initial progress on PA2 deliverables and addressed key architectural reconciliations from PA1:
- Reconciled the admissions pipeline definition: resolved the conflict in PA1 between the 5-stage UI pattern and the 6-stage comparison summary by formalizing the 6-stage lifecycle (**New, Contacted, Consulting, Trial, Enrolled, Lost**) with mandatory Lost Reason.
- Clarified access control: finalized the two-role model (**Manager and Counselor**) with record-scoping rules for PA2 documentation.
- Validated Jira breakdown: reviewed SCRUM-16 through SCRUM-25, confirmed task dependencies, and assigned distinct peer reviewers for each item to enforce two-pair review.

| Member | PA2 report task discussed | Jira key | Due date |
| --- | --- | --- | --- |
| Le Duy Tai | Set up the Jira board and manage PA2 tasks; prepare the sprint schedule and build plan; initialize Spec Kit and verify generated artifacts; approve the project scope and feature baseline. | SCRUM-22, SCRUM-23, SCRUM-24, SCRUM-25 | 2026-10-21 to 2026-10-25 |
| Tran Ngoc Truc Ly | Define user needs and product positioning. | SCRUM-16 | 2026-10-21 |
| Nguyen Quang Huy | Analyze alternatives and describe product features; create representative user workflows in Mermaid. | SCRUM-17, SCRUM-18 | 2026-10-21 |
| Phan Le Thanh Nhan | Draft the project overview, team organization, and risk management; describe product perspective, assumptions, and dependencies. | SCRUM-19, SCRUM-20 | 2026-10-21 |
| Lam Tuan Khanh | Define measurable non-functional requirements. | SCRUM-21 | 2026-10-21 |

### 2 2 Weekly Scrum Meeting Two
**Date:** 2026-10-24.

**Participants:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, and Lam Tuan Khanh. All five members attended.

**Discussion:**
The team conducted a pre-submission review of all PA2 artifacts:
- Reviewed draft sections: verified measurable NFRs in the Vision Document (performance p95 thresholds, AI graceful degradation), and validated student oversight notes in AI Usage Report entries AI01–AI07.
- Verified Spec Kit initialization environment on team workstations and confirmed Moodle LMS training completions for all five members.
- Jira tracking audit: noted that all 14 tasks completed implementation by 2026-10-23 and were placed into **In Review** for peer verification (as recorded in screenshot J01). The team confirmed acceptance criteria for all items ahead of the final Sprint Review.

| Member | Task(s) discussed for report completion | Jira key(s) | Due date(s) | Final Jira status (post-review) |
| --- | --- | --- | --- | --- |
| Le Duy Tai | Check the submission documents and supporting evidence; integrate the documents, export PDFs, and prepare the submission; manage PA2 tasks on Jira. | SCRUM-28, SCRUM-29, SCRUM-22 | 2026-10-24 to 2026-10-25 | Done |
| Tran Ngoc Truc Ly | Consolidate the AI Usage Report and evidence; consolidate the Weekly Report and meeting records. | SCRUM-27, SCRUM-26 | 2026-10-24 | Done |
| Nguyen Quang Huy | Continue the assigned product feature and Mermaid workflow report tasks. | SCRUM-17, SCRUM-18 | 2026-10-21 | Done |
| Phan Le Thanh Nhan | Continue the assigned project overview, organization, risk, assumptions, and dependencies report tasks. | SCRUM-19, SCRUM-20 | 2026-10-21 | Done |
| Lam Tuan Khanh | Continue the assigned measurable non-functional requirements report task. | SCRUM-21 | 2026-10-21 | Done |

## 3 Sprint Review and Retrospective
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

**Date:** 2026-10-24.

**Participants:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, and Lam Tuan Khanh. All five members attended.

**Sprint Review:**
- The team inspected all deliverables for Sprint 2 (Project Plan, Vision Document, Spec Kit Initialization, AI Usage Report, and supporting evidence).
- Every deliverable was evaluated against its Definition of Done: Markdown formatting standards, peer-review completion, verifiable evidence links, and cross-document consistency.
- **Outcome:** All 14 work items (SCRUM-16 through SCRUM-29) were formally accepted and transitioned from **In Review** to **Done** on the Jira board.

**Sprint Retrospective:**
- **What went well:**
  - Clear separation of responsibilities into FE and BE pods allowed parallel drafting of the Project Plan and Vision Document.
  - The two-pair review model (performer and different reviewer) caught inconsistencies early, such as role models and pipeline stages.
  - Spec Kit integration and training were completed across all members using the Moodle LMS course.
- **What could be improved:**
  - Work items accumulated in "In Review" towards the end of the sprint; in future sprints, peer reviews should be conducted on a rolling basis immediately upon task completion.
  - Initial training screenshots lacked explicit timestamp prints, requiring cross-verification via LMS gradebooks.
- **Action items for Sprint 3:**
  - Populate and commit the Sprint 3 user-story backlog in Jira at Sprint Planning (2026-10-26).
  - Adopt progressive, daily Jira status transitions (To Do -> In Progress -> In Review -> Done).
  - Prepare technical spike for the first full-stack functional group implementation using Spec Kit.

## 4 Jira Task Evidence
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

**Jira status snapshot and final lifecycle:**
- **Snapshot J01 (captured 2026-10-23 at 15:43 ICT):** The attached screenshot captures the board at the mid-sprint review checkpoint where all 14 work items were completed by authors and staged in **In Review** for peer verification.
- **Final transition to Done (2026-10-24):** Following the Sprint Review meeting on 2026-10-24, all 14 items met their acceptance criteria and were officially transitioned to **Done** on Jira.

**Jira avatar initials in the screenshot (matched to the Group 07 roster):** TD — Le Duy Tai; LK — Lam Tuan Khanh; N — Nguyen Quang Huy; PN — Phan Le Thanh Nhan; TN — Tran Ngoc Truc Ly.

| Evidence ID | Capture date | Screenshot file | What is shown | Related Jira keys |
| --- | --- | --- | --- | --- |
| J01 | 2026-10-23 15:43 ICT (UTC+07:00) | evidence/jira/J01-jira-sprint-2-2026-10-23.png | Sprint 2 - PA2 dates (12-25 Oct), 14 work items in review checkpoint | SCRUM-16 to SCRUM-29 |

![J01 Jira Sprint 2 backlog captured 2026-10-23](evidence/jira/J01-jira-sprint-2-2026-10-23.png)

## 5 Progress and Issues
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

Sprint 2 successfully concluded with 100% of planned deliverables completed, peer-reviewed, and accepted. The initial 14 Jira work items transitioned from In Review to Done upon final verification. The Sprint Review and Retrospective on 2026-10-24 reviewed team performance, identified actionable process improvements for Sprint 3, and confirmed team readiness to begin full-stack implementation with Spec Kit.

