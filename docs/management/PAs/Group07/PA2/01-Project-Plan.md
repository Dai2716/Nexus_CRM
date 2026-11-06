# Project Plan
Performed by: Phan Le Thanh Nhan and Le Duy Tai | Reviewed by: Le Duy Tai | Edited by: Le Duy Tai

| Field | Value |
| --- | --- |
| Course | CS300 / CSC13002 Introduction to Software Engineering |
| Assignment | PA2 2026 |
| Project | Nexus_CRM |
| Group | Group 07 |
| Sprint | Sprint 2 |
| Sprint dates | 2026-10-12 to 2026-10-25 |
| Version | 1.0 |
| Repository | https://github.com/Dai2716/Nexus_CRM.git |
| Jira board | https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1 |

This is the initial Project Plan for PA2. The team will revise it in PA3 using feedback received after PA2 submission.

## 1 Introduction
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy and Le Duy Tai | Edited by: Phan Le Thanh Nhan

Nexus_CRM is a web-based Customer Relationship Management (CRM) system designed to support educational admissions activities. The system aims to help managers and counselors organize lead information, track admission progress, manage interactions, and coordinate follow-up activities.

This Project Plan describes the project's objectives, scope, deliverables, assumptions, team organization, and risk management approach. It provides an initial basis for planning and coordinating the team's work throughout the five project sprints.

## 2 Project Overview
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy and Le Duy Tai | Edited by: Phan Le Thanh Nhan


### 2 1 Goals
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy and Le Duy Tai | Edited by: Phan Le Thanh Nhan

| ID | Project goal | Success measure |
| --- | --- | --- |
| G01 | Centralize lead and student-related information for admissions activities. | Authorized users can create, view, and update records according to their permissions.                                                  |
| G02 | Support the tracking of leads through the admissions pipeline.             | Users can track records across the six predefined admission stages: New, Contacted, Consulting, Trial, Enrolled, and Lost.              |
| G03 | Improve the efficiency of admissions communication and follow-up.          | Users can record interactions, manage follow-up tasks, and use the AI Email Draft Assistant to prepare email drafts for manual review. |
| G04 | Provide an integrated web application for admissions management.           | The agreed project features can be demonstrated and checked against their acceptance criteria by PA5.                                  |

### 2 2 Scope
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy and Le Duy Tai | Edited by: Phan Le Thanh Nhan

**In scope:** 
- User authentication and account management for the two application roles only: Managers and Counselors. Managers administer staff accounts and permissions within their authorized scope.
- Team and assignment management.
- Lead management and admissions pipeline tracking.
- Course management.
- Activity, interaction, and follow-up task management.
- Student and enrollment management.
- Admissions dashboard and reporting.
- AI-assisted email drafting, with users reviewing and editing drafts before sending them manually.

**Out of scope:** 
- Public self-registration for staff accounts.
- Automatic sending of AI-generated emails without user review.
- Features not included in the team's agreed requirements and project plan.

### 2 3 Deliverables
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy and Le Duy Tai | Edited by: Phan Le Thanh Nhan

| Deliverable | Description | Target sprint | Completion evidence |
| --- | --- | --- | --- |
| Project Plan           | Initial project plan, including objectives, scope, organization, and risks.          | Sprint 2 / PA2 | Project Plan Markdown and PDF       |    
| Vision Document        | Description of the product vision, stakeholders, features, and quality requirements. | Sprint 2 / PA2 | Vision Document Markdown and PDF    |
| Project application    | Web application implementing the features agreed upon by the team.                   | Sprints 3–5    | Source code and test evidence       |
| Final application demo | Demonstration of the agreed project features.                                        | Sprint 5 / PA5 | Demo evidence and acceptance checks |

### 2 4 Assumptions
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy and Le Duy Tai | Edited by: Phan Le Thanh Nhan

| ID | Assumption | Validation method | Impact if false |
| --- | --- | --- | --- |
| A01 | The team can obtain and maintain access to the shared GitHub repository and Jira board. | Verify repository access and Jira permissions at the beginning of the sprint.                                         | Collaboration and progress tracking may be delayed.                         |
| A02 | The team will use the requirements agreed upon in PA1 as the initial baseline for PA2.  | Compare the PA2 Project Plan and Vision Document against the PA1 report and confirm changes with the team.            | Inconsistent requirements may lead to rework.                               |
| A03 | An external AI service may be needed to support AI-assisted email drafting.             | Confirm the technical approach, API availability, and any access or usage limitations during implementation planning. | The AI feature may require an alternative implementation or a revised plan. |

## 3 Project Organization
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy and Le Duy Tai | Edited by: Phan Le Thanh Nhan

### 3 1 Team Structure and Roles
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy and Le Duy Tai | Edited by: Phan Le Thanh Nhan

The five-member team follows Scrum. Le Duy Tai coordinates sprint planning, Jira, Spec Kit, build planning, and integration; the other members lead their assigned areas. Each task has one performer and a different reviewer. Members update Jira and record their work and AI usage.

| Member | Student ID | Role or responsibilities |
| --- | --- | --- |
| Le Duy Tai | 24120432 | Coordinates Jira, GitHub, Spec Kit setup, sprint schedule, build planning, and final integration. |
| Tran Ngoc Truc Ly | 24120376 | Defines user needs, stakeholder descriptions, and product positioning. |
| Nguyen Quang Huy | 24120325 | Documents product features, alternatives, and workflow diagrams. |
| Phan Le Thanh Nhan | 24120400 | Defines project scope, assumptions, project organization, responsibilities, and risk management. |
| Lam Tuan Khanh | 24120337 | Defines non-functional requirements and consolidates weekly and AI usage reports. |

### 3 2 Risk Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy and Le Duy Tai | Edited by: Phan Le Thanh Nhan

Risk likelihood and impact will be reviewed during sprint meetings. Owners coordinate responses and update Jira when needed.

| ID | Risk and cause | Likelihood | Impact | Mitigation | Contingency | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | **Member unavailability:** A team member may be unable to complete assigned tasks on time because of academic workload or unexpected circumstances. | Medium     | High   | Assign clear responsibilities, track progress in Jira, and report blockers early.                                                                    | Reassign or split the affected tasks with the leader's approval and adjust the schedule if necessary.                  | Le Duy Tai          |
| R02 | **Technical issues:** Integration problems or external AI service limitations may delay implementation.                                             | Medium     | High   | Agree on interfaces and acceptance criteria early, test integrations incrementally, and verify external service requirements before relying on them. | Prioritize core CRM workflows and consider a fallback for AI-assisted drafting if the external service is unavailable. | Phan Le Thanh Nhan   &   Lam Tuan Khanh |
| R03 | **Scope creep:** New feature requests or unclear requirements may increase workload beyond the agreed project scope.                                | Medium     | High   | Confirm the scope and feature list with the leader, document changes, and assess their impact before accepting them.                                 | Defer non-essential changes to a later sprint or exclude them from the current release after team agreement.           | Le Duy Tai          |

## 4 Project Plan
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai | Edited by: Le Duy Tai

### 4 1 Scrum Process
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai | Edited by: Le Duy Tai

The team uses two-week sprints and tracks tasks, owners, due dates, and status in Jira. Each sprint has one planning meeting, two Scrum meetings, and a Sprint Review and Retrospective, recorded in the Weekly Report. Each task has a performer and a different reviewer; it is complete when its criteria are met and reviewed. All 14 Sprint 2 work items have been reviewed, verified against their acceptance criteria, and moved to Done upon the Sprint Review.

### 4 2 Schedule Across Five Sprints
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai | Edited by: Le Duy Tai

The project follows a committed two-week sprint cadence aligned with project milestones and PA deadlines on the Jira project roadmap. Sprints 1 and 2 are completed; Sprint 3–5 milestone dates and goals are committed to the release schedule, with task-level decomposition finalized at each sprint planning session.

| Sprint | PA | Dates | Sprint goal | Planned tasks and outputs | Jira reference |
| --- | --- | --- | --- | --- | --- |
| 1 | PA1 | 2026-09-21 to 2026-10-10 | Establish the project baseline and team process. | Submit the project proposal and existing-app survey; agree on the team contract and development tools. | [SE-G07 Jira board](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1) |
| 2 | PA2 | 2026-10-12 to 2026-10-25 | Complete and review the initial PA2 submission package. | Prepare the initial Project Plan and Vision Document; initialize Spec Kit; document AI usage, sprint meetings, and supporting evidence. | [SE-G07 Jira board](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1) |
| 3 | PA3 | 2026-10-26 to 2026-11-08 | Refine requirements and implement one functional group end to end. | Revise the Project Plan and Vision after TA feedback; produce use-case diagrams, specifications, and prototypes; implement one full-stack functional group with Spec Kit and prepare its narrated demo. | [SE-G07 Jira board](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1) (Committed Sprint 3 roadmap) |
| 4 | PA4 | 2026-11-09 to 2026-11-22 | Extend the implementation and document the architecture. | Revise use cases; prepare C4 context, container, component, and deployment diagrams matching the implementation; implement two additional functional groups end to end and prepare narrated demos. | [SE-G07 Jira board](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1) (Committed Sprint 4 roadmap) |
| 5 | PA5 | 2026-11-23 to 2026-12-06 | Validate and demonstrate the integrated product. | Complete agreed features; review and refine generated tests; prepare and execute at least 50 functional test cases across five use cases; report bugs and rehearse the final demo. | [SE-G07 Jira board](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1) (Committed Sprint 5 roadmap) |

Sprint 3–5 milestone schedules are committed to two-week cadences matching course milestones.

### 4 3 Detailed Tasks for the Upcoming Sprint
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai | Edited by: Le Duy Tai

Sprint covered by the detailed plan: Sprint 3 / PA3, 2026-10-26 to 2026-11-08 (Committed on Jira roadmap; task tickets to be created at Sprint 3 Planning).

Proposed Sprint 3 assignments; Jira keys and estimates will be added during sprint planning.

| Jira key or creation point | Task and output | Performer | Reviewer | Due date | Dependencies | Completion criterion | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Create at Sprint 3 Planning | Select one functional group for PA3; agree scope, user value, acceptance criteria, and workload. | Le Duy Tai | Phan Le Thanh Nhan | 2026-10-26 | PA2 Vision and TA feedback, when available | Scope and acceptance criteria are recorded in Jira and agreed by the team. | Planned |
| Create at Sprint 3 Planning | Revise Project Plan using TA feedback; update schedule, risks, and known project information. | Phan Le Thanh Nhan | Nguyen Quang Huy | 2026-11-01 | TA feedback | Revised Markdown includes a change record and matches current Jira and team decisions. | Planned |
| Create at Sprint 3 Planning | Refine user needs and related Vision sections; prepare the primary user-flow prototype. | Tran Ngoc Truc Ly | Phan Le Thanh Nhan | 2026-11-03 | TA feedback and selected functional group | User needs trace to the selected flow; prototype screens are linked to the use-case specification. | Planned |
| Create at Sprint 3 Planning | Update feature descriptions, Mermaid use-case diagram, and use-case specifications; prepare the supporting prototype interactions. | Nguyen Quang Huy | Lam Tuan Khanh | 2026-11-03 | Selected functional group and Tran Ngoc Truc Ly's user-needs input | Diagram, specifications, feature descriptions, and prototype interactions agree. | Planned |
| Create at Sprint 3 Planning | Update measurable NFRs and define backend verification checks; compile PA3 AI Usage and Weekly Reports from member-provided evidence. | Lam Tuan Khanh | Tran Ngoc Truc Ly | 2026-11-07 | Selected feature, current requirements, actual member records | NFRs have verifiable checks; reports use genuine usage and meeting evidence. | Planned |
| Create at Sprint 3 Planning | FE pod: implement the selected user flow and screens. | Tran Ngoc Truc Ly | Nguyen Quang Huy | 2026-11-07 | Approved use-case specification and prototype | User can complete the agreed flow in the UI; changes are committed and reviewed. | Planned |
| Create at Sprint 3 Planning | FE pod: implement forms, states, and UI-to-API behavior for the selected flow. | Nguyen Quang Huy | Tran Ngoc Truc Ly | 2026-11-07 | Approved use-case specification and API contract | UI handles success, validation, and error states and is reviewed against the use case. | Planned |
| Create at Sprint 3 Planning | BE pod: implement the selected flow's API, business rules, and authorization checks. | Phan Le Thanh Nhan | Lam Tuan Khanh | 2026-11-07 | Approved use case, data model, and acceptance criteria | API enforces agreed rules and permissions; relevant checks are recorded. | Planned |
| Create at Sprint 3 Planning | BE pod: implement persistence and data validation for the selected flow. | Lam Tuan Khanh | Phan Le Thanh Nhan | 2026-11-07 | Approved data model and API contract | Data is persisted and validated as required; invalid/error cases are checked. | Planned |
| Create at Sprint 3 Planning | Participate in both FE and BE pods; initialize/maintain Spec Kit artifacts, coordinate the integration contract, integrate the end-to-end build, and prepare the narrated demo. | Le Duy Tai | Phan Le Thanh Nhan | 2026-11-08 | FE/BE pod work, approved scope, initialized Spec Kit | The selected functional group works end to end across UI, API/business logic, and persistence; Spec Kit artifacts and narrated demo are included. | Planned |

Coding is split between FE (Tran Ngoc Truc Ly and Nguyen Quang Huy) and BE (Phan Le Thanh Nhan and Lam Tuan Khanh). Le Duy Tai works across both pods on Spec Kit, contracts, and integration. Each member also has a non-coding task. Together, the pods deliver one selected functional group end to end.

### 4 4 Planned Tasks for Later Sprints
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai | Edited by: Le Duy Tai

Later sprint tasks are high-level; assignments and dates will be set at each sprint's start.

| Sprint | Planned task | Expected output | Dependency |
| --- | --- | --- | --- |
| Sprint 3 / PA3 | Revise the plan and vision; model and specify use cases; prototype each use case; implement one selected functional group using Spec Kit. | Revised documents, use-case diagrams/specifications, prototype screens, one end-to-end feature group, narrated demo. | TA feedback and team selection of the functional group. |
| Sprint 4 / PA4 | Revise use cases; document C4 context, container, component, and deployment views; implement two additional functional groups. | Updated use-case documents, architecture report, two end-to-end feature groups, generated tests, narrated demos. | PA3 baseline and implementation; architecture must match actual code. |
| Sprint 5 / PA5 | Refine and execute tests, fix defects, integrate the product, and rehearse the final demo. | Test plan, at least 50 executed functional test cases across five use cases, bug report, final product demo and submission package. | Implemented feature groups and official PA5 demo/submission dates. |

### 4 5 Build Plan
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai | Edited by: Le Duy Tai

Planned number of builds: 3 incremental builds (proposed).

Build dates and feature groups are estimates pending sprint planning and course dates.

| Build ID | Sprint | Planned date | Included features | Tests and acceptance checks | Performer | Reviewer | Artifact or tag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B01 | 3 / PA3 | 2026-11-08 (estimate) | One functional group selected by the team at Sprint Planning. | Demonstrate the selected group end to end across UI, API/business logic, and persistent data; check its acceptance criteria; include Spec Kit artifacts and a narrated demo. | Le Duy Tai (integration lead; proposed) | Phan Le Thanh Nhan (proposed) | Proposed Git tag: `pa3-build` |
| B02 | 4 / PA4 | 2026-11-22 (estimate) | Two additional functional groups selected by the team. | Verify UI, API/business logic, and persistence for both groups; run relevant generated tests; check that C4 diagrams describe the implementation; prepare narrated demos. | Le Duy Tai (integration lead; proposed) | Phan Le Thanh Nhan (proposed) | Proposed Git tag: `pa4-build` |
| B03 | 5 / PA5 | 2026-12-06 (estimate; before official demo to be confirmed) | All agreed project features. | Execute the PA5 test plan, including at least 50 functional test cases across five use cases; record failures and fixes; run regression checks; rehearse the final demo. | Le Duy Tai (integration lead; proposed) | Phan Le Thanh Nhan (proposed) | Proposed Git tag: `pa5-final` |

### 4 6 Jira Consistency Check
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai | Edited by: Le Duy Tai

| Check date | Jira evidence | Differences found | Resolution | Checked by |
| --- | --- | --- | --- | --- |
| 2026-10-23 | `evidence/jira/J01-jira-sprint-2-2026-10-23.png` | Snapshot captured at peer-review checkpoint showing 14 work items in In Review. Sprint 3–5 milestone containers established on project roadmap. | Verified all 14 work items completed authoring by 2026-10-23; following final Sprint Review on 2026-10-24, all 14 work items were approved and transitioned to Done. | Le Duy Tai |

## Appendix A References
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai | Edited by: Le Duy Tai

| Reference | Location | Use in this plan |
| --- | --- | --- |
| PA2 2026 assignment | Course-provided `PA2-2026.pdf` | Required plan structure and deliverables |
| PA1 project proposal and existing-app survey | `docs/management/PAs/PA1/PA1_report.md`, Sections 1 and 2.1-2.4; exported copy: `docs/management/PAs/PA1/PA1_report.pdf` | Project baseline, user roles, functional groups, and surveyed alternatives. |
| Jira board | https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1 | Sprint 2 schedule and task status; later sprint dates remain proposed until added to Jira. |
| Group 07 Jira Sprint 2 snapshot | `evidence/jira/J01-jira-sprint-2-2026-10-23.png` | Sprint 2 dates, task assignments, due dates, and statuses. |

