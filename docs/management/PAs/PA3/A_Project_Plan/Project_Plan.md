# Revised Project Plan
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project | Nexus_CRM |
| Course | CS300 / CSC13002 Introduction to Software Engineering |
| Group | Group 07 |
| Version / date | 1.2 / 2026-11-07 |
| Sprint | Sprint 3 / PA3 |
| Sprint dates | 2026-10-26 to 2026-11-08 |
| PA3 submission deadline | 2026-11-08 at 00:00 (Asia/Ho_Chi_Minh; start of the date) |
| PA2 baseline | [PA2 Project Plan](../../PA2/01-Project-Plan.md) |
| Current status | Sprint 3 is in progress as of 2026-11-07. The team received the PA2 grade and teaching-assistant feedback on 2026-10-31 and began PA3 revision work that day. PA3 submission is due at 00:00 on 2026-11-08 (Asia/Ho_Chi_Minh). |

## 1. Purpose and sprint objective
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

This plan defines the PA3 scope, schedule, responsibilities, risks, and completion criteria for Nexus_CRM. Sprint 3 covers revision of the project baseline, preparation of the use-case model, specifications and PNG prototypes, and delivery of one selected functional group with its Spec Kit artifacts and verification evidence.

The team received the PA2 grade and teaching-assistant feedback on 2026-10-31 and began revising the PA3 Project Plan and Vision Document that day. Sprint 3 planning had taken place earlier, on 2026-10-26; revision and implementation work began after the feedback arrived. The scheduled Sprint 3 window is 2026-10-26 to 2026-11-08, and the PA3 submission deadline is 00:00 on 2026-11-08 (Asia/Ho_Chi_Minh). The overall five-sprint schedule remains aligned with the PA2 baseline; this plan records progress as of 2026-11-07.

## 2. Project scope and current status
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.1 In scope
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Maintain the two application roles: Manager and Counselor, with actions limited to each user's authorized scope.
- Support the PA3 account-registration decision: public registration with a registrant-selected initial Manager or Counselor role and immediate account activation.
- Document the nine product groups F01–F09 in the PA3 Vision, use-case model, active Part D specifications, and linked PNG prototype evidence.
- Lead creation and assignment follow the active Part D F03 specifications: a Counselor-created Lead is owned by its creator; a Manager-created Lead is assigned to an active Counselor on the Manager's team during creation. F03/UC-008 governs later assignment and reassignment.
- Implement **Lead Management and Handover** as the PA3 end-to-end functional group. Its active F03 use cases cover lead creation, list/detail, editing, archive, quick search, and Manager assignment/reassignment; the shared pipeline transition maps to F04/UC-001.
- Maintain the corresponding Spec Kit specification, plan, tasks, research, data model, API contract, requirements checklist, quickstart, design decisions, and verification record.
- Record AI usage, sprint meetings, Jira progress, implementation evidence, and final submission evidence using actual project records.

### 2.2 Out of scope for the PA3 implementation group
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Implementing all nine functional groups in the PA3 sprint. Other groups remain in the product and requirements baseline for later project work.
- Automatic email sending, payment processing, student/guardian login, and user-defined pipeline stages.
- CSV/XLSX bulk Lead import is excluded from the entire product scope, not deferred to a later sprint. Lead intake uses the Create Lead form.
- Claiming browser-driven UI verification or production-scale performance without corresponding evidence; the narrated-demo link will be included with the final submission.

### 2.3 Status against the PA2 plan
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| PA2 baseline item | PA3 status as of 2026-11-07 | Evidence / location |
|---|---|---|
| Revise Project Plan and Vision for PA3 | Revision work began on 2026-10-31, the date the PA2 grade and teaching-assistant feedback were received. The Project Plan and Vision were reviewed by Tran Ngoc Truc Ly. | This document; [Vision Document](../B_Vision/Vision_Document.md); [Changes from PA2](../Changes.md). |
| Prepare the use-case model and specifications | Part C contains the model and FR crosswalk. The active Part D inventory has 29 specifications with corresponding PNG prototype assets. | [Use-Case Model](../C_Use_Case_Model/Use_Case_Model.md); [Prototype gallery](../D_Use_Case_Specifications/Prototypes/index.html). |
| Implement one functional group end to end | Lead Management and Handover implementation is tracked in the Spec Kit. API integration and build evidence are recorded; one backend unit check is incomplete and browser-driven behavior is not claimed as verified. | [Feature specification](../../../../../src/specs/006-pa3-lead-management/spec.md); [verification record](../../../../../src/specs/006-pa3-lead-management/verification.md). |
| Complete Sprint 3 meeting and review records | Sprint Planning was held on 2026-10-26 at 21:30 and Scrum 1 on 2026-11-03 at 21:30 (Asia/Ho_Chi_Minh); all five members attended those meetings. A second formal Scrum meeting was not held; the team coordinated through Zalo. At the final sprint review, the team reviewed its working method and agreed that product components must be consistent with one another. See the Sprint 3 Plan and Meeting Report for the records and Jira evidence. | [Sprint 3 Plan](../F_Reports/Weekly_Reports/PA3_Sprint_Plan.md) and [Meeting Report](../F_Reports/Weekly_Reports/PA3_Meeting_Report.md) record the PA3 work plan, Scrum 1 allocation, Zalo coordination in place of a second formal Scrum, the final sprint review, and Jira status evidence. |
| Prepare narrated demo and submission evidence | The demo was recorded on 2026-11-06; its link is to be included in the submitted product. The link and presenters remain to be recorded. Per-member Git log exports are present under Submission_Evidence/gitlog; PDF exports remain to be prepared. Submission is due at 00:00 on 2026-11-08 (Asia/Ho_Chi_Minh). | T047 is deferred in the [Spec Kit task list](../../../../../src/specs/006-pa3-lead-management/tasks.md); [Jira screenshot evidence](../Submission_Evidence/jira/Jira_01.png). |

## 3. Team and responsibilities
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

The five-member team and core responsibilities below continue the PA2 team organization and follow the PA3 task distribution. Tran Ngoc Truc Ly and Le Duy Tai completed the final review of the submission package.

| Member | Student ID | PA3 responsibility |
|---|---:|---|
| Le Duy Tai | 24120432 | Prepare and edit the PA3 Project Plan; coordinate the sprint; create and assign Jira tasks; manage branches, merges, and the repository; support integration and unblock team members; consolidate Git/Jira evidence and package the submission; prepare assigned use-case specifications and coordinate the demo. |
| Tran Ngoc Truc Ly | 24120376 | Conduct the final review of the complete submission package; prepare the AI usage report and weekly meeting records; verify prototype coverage; contribute to the Vision and assigned use-case specifications. |
| Nguyen Quang Huy | 24120325 | Prepare the Part C use-case diagram; check actor relationships and functional-requirement coverage; prepare assigned use-case specifications and prototypes; coordinate the narrated demo with the implementation lead. |
| Phan Le Thanh Nhan | 24120400 | Prepare assigned use-case specifications and prototypes; maintain project scope and risk documentation. |
| Lam Tuan Khanh | 24120337 | Deliver the selected end-to-end functional group using Spec Kit, including its specification, plan, tasks, interface, logic, and data storage; prepare assigned use-case specifications and prototypes and provide implementation evidence. |

## 4. Work plan and schedule
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 4.1 Sprint milestones
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Sprint | PA | Dates | Goal and planned output | Current status / evidence |
|---|---|---|---|---|
| 1 | PA1 | 2026-09-21 to 2026-10-10 | Establish project proposal, team process, and existing-application survey. | Baseline dates and deliverables carried forward from PA2 Project Plan. |
| 2 | PA2 | 2026-10-12 to 2026-10-25 | Prepare the initial Project Plan and Vision and initialize project tools. | Completed according to the PA2 Project Plan. |
| 3 | PA3 | Calendar window: 2026-10-26 to 2026-11-08; revision and implementation work began 2026-10-31 after the PA2 grade and teaching-assistant feedback arrived | Revise the Project Plan and Vision in response to the feedback; prepare the use-case model, specifications, and prototypes; implement one functional group and prepare its Spec Kit artifacts. | The Project Plan and Vision were reviewed by Tran Ngoc Truc Ly. Sprint Planning was held on 2026-10-26 at 21:30 and Scrum 1 on 2026-11-03 at 21:30 (Asia/Ho_Chi_Minh); the final sprint review took place on 2026-11-07 at its scheduled 21:30 time. A second formal Scrum meeting was not held; the team coordinated through Zalo. The review covered the team’s working method and agreement on consistency across product components. The demo was recorded on 2026-11-06. The final demo link remains to be recorded before the 00:00 2026-11-08 submission deadline. |
| 4 | PA4 | 2026-11-09 to 2026-11-22 | Revise use cases; prepare C4 architecture views matching the implementation; implement two additional functional groups and prepare their demos. | Planned. Detailed assignments and acceptance criteria are to be set at Sprint 4 planning. |
| 5 | PA5 | 2026-11-23 to 2026-12-06 | Integrate the agreed product, complete and execute the test plan, fix defects, and prepare the final demonstration and submission. | Planned. The PA2 baseline calls for at least 50 functional test cases across five use cases; official PA5 demonstration/submission dates remain to be confirmed against course guidance. |

### 4.2 Sprint 3 work items
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Work item | Owner | Planned finish | Dependency / completion evidence | Status as of 2026-11-07 |
|---|---|---|---|---|
| Revise the Project Plan and record changes from PA2 in response to the PA2 grade and teaching-assistant feedback. | Le Duy Tai | Before 2026-11-08 00:00 | PA2 Project Plan, received assessment feedback, current PA3 scope, and PA3 artifacts. | Revised and reviewed by Tran Ngoc Truc Ly. |
| Revise the Vision in response to the PA2 grade and teaching-assistant feedback; link requirements to use cases. | Tran Ngoc Truc Ly | 2026-10-31 to 2026-11-07; submission due 2026-11-08 00:00 | PA2 Vision, received assessment feedback, PA3 scope decisions, Part C, and active Part D set. | Vision and crosswalk updated and reviewed by Tran Ngoc Truc Ly and Le Duy Tai. |
| Maintain Part C and the active use-case inventory. | Nguyen Quang Huy | 2026-11-03 | Feature IDs and use-case IDs agree with Part D. | Model and crosswalk are present. |
| Prepare F01/F02 specifications and prototype evidence. | Le Duy Tai | 2026-11-03 | Active specifications and PNG evidence match the Part C inventory. | Specifications and linked prototypes are present. |
| Prepare F03 Lead Management specifications and prototype evidence. | Lam Tuan Khanh | 2026-11-03 | Active specifications and PNG evidence match the Part C inventory. | Specifications and linked prototypes are present. |
| Prepare F04/F05 specifications and prototype evidence. | Phan Le Thanh Nhan | 2026-11-03 | Active specifications and PNG evidence match the Part C inventory. | Specifications and linked prototypes are present. |
| Prepare F06/F07 specifications and prototype evidence. | Nguyen Quang Huy | 2026-11-03 | Active specifications and PNG evidence match the Part C inventory. | Specifications and linked prototypes are present. |
| Prepare F08/F09 specifications and prototype evidence. | Tran Ngoc Truc Ly | 2026-11-03 | Active specifications and PNG evidence match the Part C inventory. | Specifications and linked prototypes are present. |
| Deliver Lead Management and Handover, Spec Kit artifacts, and verification evidence. | Lam Tuan Khanh | 2026-11-07 | Approved feature scope, source implementation, and recorded verification outcomes. | T001–T046 are recorded complete. T047 is deferred until submission preparation. |
| Complete the AI usage report and Weekly Reports using actual records. | Tran Ngoc Truc Ly | Before 2026-11-08 00:00 | Actual AI-use history, meeting dates, participants, decisions, and Jira evidence. | AI Usage Report contains logs. The Sprint 3 Plan and Meeting Report record the task allocation, formal meeting status, final review focus, and supplied Jira evidence. Individual spoken progress updates and separate meeting screenshots were not recorded. |
| Review the complete PA3 submission package and consolidate required corrections. | Tran Ngoc Truc Ly | Before 2026-11-08 00:00 | Complete Project Plan, Vision, Parts C–F, prototypes, implementation artifacts, and supporting evidence. | Reviewed by Tran Ngoc Truc Ly and Le Duy Tai; review date was not provided. |
| Capture the narrated demo and assemble final submission evidence. | Le Duy Tai | Before 2026-11-08 00:00 | Working implementation, presenters, recording, Git history, PDFs, and submission checklist. | Demo recorded 2026-11-06; add the link and remaining submission evidence before the deadline. |

Task-level Jira keys, estimates, and completion dates are maintained on the team board. The task allocation follows the PA3 distribution: project coordination, Jira and repository management, cross-review, use-case diagram and coverage checks, use-case specifications and prototypes, end-to-end implementation, reporting, and final package review.

### 4.3 Later sprint work
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Sprint | Planned work | Expected output | Dependency |
|---|---|---|---|
| Sprint 4 / PA4 | Revise use cases; document C4 context, container, component, and deployment views that match the implementation; implement two additional functional groups. | Updated requirements and use cases, architecture report, two additional end-to-end groups, generated tests, and narrated demos. | PA3 baseline and implemented group; team selection and Sprint 4 planning. |
| Sprint 5 / PA5 | Integrate the agreed features; review and run tests; fix defects; prepare the final demo and submission. | Test plan and results, bug report, integrated application, demo, and submission package. | Completed PA3/PA4 work and official PA5 demonstration/submission dates and instructions. |

## 5. Resources, tools, and communication
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Resource / tool | Purpose | Owner / access notes |
|---|---|---|
| [GitHub repository](https://github.com/Dai2716/Nexus_CRM.git) | Source code, Markdown deliverables, and version history. | Shared Group 07 repository; access managed by the team. |
| [Jira board](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1) | Sprint planning, task owners, due dates, and status. | Use the team board; preserve actual task screenshots for PA3 submission. |
| Spec Kit | Specification-driven planning and implementation artifacts for Lead Management. | Canonical artifacts are under `src/specs/006-pa3-lead-management/`; index: [Feature specification](../../../../../src/specs/006-pa3-lead-management/spec.md). |
| Application stack | PA3 Lead Management implementation. | React 18, Vite 5, Node.js 22, Express 4, PostgreSQL 16, as recorded in the implementation report. |
| Team meetings | Sprint planning, Scrum 1, Zalo coordination in place of a second formal Scrum, final review, and retrospective. | See the [Sprint 3 Plan](../F_Reports/Weekly_Reports/PA3_Sprint_Plan.md) and [Meeting Report](../F_Reports/Weekly_Reports/PA3_Meeting_Report.md) for the work plan, meeting records, and Jira evidence. |

## 6. Risks, assumptions, and responses
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| ID | Risk / assumption | Likelihood / impact | Response or validation | Owner |
|---|---|---|---|---|
| R01 | A member may be unavailable or delayed by academic workload or unexpected circumstances. | Medium / High | Track work in Jira, surface blockers early, and reassign or split affected work with team agreement. | Le Duy Tai |
| R02 | Integration issues or AI-provider limits may delay implementation or draft generation. | Medium / High | Agree interfaces early, verify integrations incrementally, and keep core CRM workflows usable if AI is unavailable. | Phan Le Thanh Nhan; Lam Tuan Khanh |
| R03 | Delayed assessment feedback can shorten the time available for revising planning documents and completing sprint deliverables. | Medium / High | Review the returned grade and feedback promptly, identify required changes, prioritize dependent planning documents, and coordinate the remaining work through the sprint board. | Le Duy Tai |
| R04 | Missing detailed meeting, Jira, or demo-link evidence may prevent a complete PA3 submission. | High / High | Complete reports from actual records; capture Jira and Git evidence; add the demo link; export final PDFs. | Le Duy Tai |
| A01 | The team retains access to its shared GitHub repository and Jira board. | Assumption | Check access during sprint planning; loss of access can interrupt collaboration and tracking. | Le Duy Tai |
| A02 | The Manager/Counselor role model and current PA3 scope remain the requirements baseline. | Assumption | Reconcile approved changes across Vision, Part C, Part D, and implementation artifacts. | Project team |
| A03 | An appropriate AI service may be available if external AI is used for draft generation. | Assumption | Confirm provider access, credentials, usage limits, and fallback behavior before deployment. | Lam Tuan Khanh |

## 7. Quality and completion criteria
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The PA3 Project Plan and Vision contain no template placeholders and reflect the approved scope; reviewer names are recorded after the formal review.
- Every active Part C use case has one matching Part D specification and PNG prototype evidence; IDs and Vision FR crosswalks agree.
- The PA3 Lead Management functional group includes frontend, backend/business logic, persistence, Spec Kit artifacts, and recorded verification outcomes.
- Test results and limitations are reported accurately. Current evidence includes the passing focused API acceptance case, 31/31 backend integration suite, successful frontend production build, local performance evidence, and the incomplete backend unit suite (12/13).
- Detailed sprint meeting records, Jira task evidence, and AI-use records are included. The final narrated-demo URL and PDF exports are to be added from actual evidence before submission. Per-member Git history exports are present under Submission_Evidence/gitlog. Meeting dates and attendance are recorded in this plan; detailed notes and evidence are not represented as complete until the corresponding artifacts are present.

## 8. References
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

- [PA2 Project Plan](../../PA2/01-Project-Plan.md) — project baseline, team, schedule, and risks.
- [PA3 Changes](../Changes.md) — changes from PA2.
- [PA3 Vision Document](../B_Vision/Vision_Document.md) — product scope and functional/quality requirements.
- [PA3 Use-Case Model](../C_Use_Case_Model/Use_Case_Model.md) — actors, inventory, diagrams, and FR crosswalk.
- [PA3 prototype gallery](../D_Use_Case_Specifications/Prototypes/index.html) — active specifications and prototype evidence.
- [PA3 feature specification](../../../../../src/specs/006-pa3-lead-management/spec.md) and [verification record](../../../../../src/specs/006-pa3-lead-management/verification.md) — implementation scope and recorded outcomes.

## 9. Jira evidence and remaining build planning
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

The supplied screenshots show task keys, avatar initials, displayed due dates and status. They do not show all reviewer fields or prove actual completion times. The snapshot below transcribes only visible information; dates have no capture timestamp and are not represented as live Jira state.

| Jira key | Work item | Displayed assignee initials | Displayed due date | Visible status | Evidence |
|---|---|---|---|---|---|
| SCRUM-30 | Create and Assign Sprint Backlog | TD | Nov 4 | Done | Jira_02 |
| SCRUM-41 | Create Mermaid Use Case Diagram | N | Nov 6 | Done | Jira_01 |
| SCRUM-38 | Create Functional Requirement to Use Case Mapping | PN | Nov 6 | Done | Jira_01 |
| SCRUM-46 | Create Spec Kit Specification, Plan, and Tasks | LK | Nov 6 | Done | Jira_02 |
| SCRUM-47 | Implement Functional Group Frontend | LK | Nov 6 | Done | Jira_02 |
| SCRUM-48 | Implement Backend API and Business Logic | LK | Nov 6 | Done | Jira_01 |
| SCRUM-49 | Implement Data Persistence | LK | Nov 6 | Done | Jira_01 |
| SCRUM-50 | Integrate and Prepare End-to-End Demo | LK | Nov 6 | Done | Jira_02 |
| SCRUM-36 | Capture Jira Assignment and Progress Evidence | TD | Nov 7 | Done | Jira_01 |
| SCRUM-54 | Review Submission Package and Report Issues | TN | Nov 7 | Done | Jira_02 |
| SCRUM-37 | Export Documents and Package PA3 Submission | TD | Not visible | In Review | Jira_01 |

[Jira_01 screenshot](../Submission_Evidence/jira/Jira_01.png) and [Jira_02 screenshot](../Submission_Evidence/jira/Jira_02.png) provide the supplied assignment/progress evidence. Reviewer names for A–D are recorded in [Review Record](../Review_Record.md); task-specific reviewers must be verified against Jira and are not inferred from avatar initials.

| Build planning item | Current confirmed state |
|---|---|
| Planned number of builds | Not yet specified by the team |
| Build dates and included feature sets | Not yet specified by the team |
| Build acceptance and review dates | Not yet specified by the team |
| Final demonstration coverage | Plan all agreed product features for Sprint 5; CSV/XLSX import is excluded |

Demo URL: 
