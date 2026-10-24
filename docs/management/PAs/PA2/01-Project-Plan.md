# Project Plan
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Field | Value |
| --- | --- |
| Course | CS300 / CSC13002 Introduction to Software Engineering |
| Assignment | PA2 2026 |
| Project | [Project name] |
| Group | [Group ID] |
| Sprint | Sprint 2 |
| Sprint dates | [Start date] to [End date] |
| Version | [Version] |
| Repository | [URL] |
| Jira board | [URL] |

> Replace all bracketed placeholders with verified team information. Delete instructional blockquotes before submission. This plan is an initial draft to be revised in PA3 after TA feedback.

## 1 Introduction
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

Nexus_CRM is a web-based Customer Relationship Management (CRM) system designed to support educational admissions activities. The system aims to help managers and counselors organize lead information, track admission progress, manage interactions, and coordinate follow-up activities.

This Project Plan describes the project's objectives, scope, deliverables, assumptions, team organization, and risk management approach. It provides an initial basis for planning and coordinating the team's work throughout the five project sprints.

## 2 Project Overview
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan


### 2 1 Goals
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

| ID | Project goal | Success measure |
| --- | --- | --- |
| G01 | Centralize lead and student-related information for admissions activities. | Authorized users can create, view, and update records according to their permissions.                                                  |
| G02 | Support the tracking of leads through the admissions pipeline.             | Users can track records across the defined admission stages: New, Contacted, Consulting, Enrolled, and Lost.                           |
| G03 | Improve the efficiency of admissions communication and follow-up.          | Users can record interactions, manage follow-up tasks, and use the AI Email Draft Assistant to prepare email drafts for manual review. |
| G04 | Provide an integrated web application for admissions management.           | The agreed project features can be demonstrated and checked against their acceptance criteria by PA5.                                  |

### 2 2 Scope
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

**In scope:** 
- User authentication and account management for Managers and Counselors.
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
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

| Deliverable | Description | Target sprint | Completion evidence |
| --- | --- | --- | --- |
| Project Plan           | Initial project plan, including objectives, scope, organization, and risks.          | Sprint 2 / PA2 | Project Plan Markdown and PDF       |    
| Vision Document        | Description of the product vision, stakeholders, features, and quality requirements. | Sprint 2 / PA2 | Vision Document Markdown and PDF    |
| Project application    | Web application implementing the features agreed upon by the team.                   | Sprints 3–5    | Source code and test evidence       |
| Final application demo | Demonstration of the agreed project features.                                        | Sprint 5 / PA5 | Demo evidence and acceptance checks |

### 2 4 Assumptions
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

| ID | Assumption | Validation method | Impact if false |
| --- | --- | --- | --- |
| A01 | The team can obtain and maintain access to the shared GitHub repository and Jira board. | Verify repository access and Jira permissions at the beginning of the sprint.                                         | Collaboration and progress tracking may be delayed.                         |
| A02 | The team will use the requirements agreed upon in PA1 as the initial baseline for PA2.  | Compare the PA2 Project Plan and Vision Document against the PA1 report and confirm changes with the team.            | Inconsistent requirements may lead to rework.                               |
| A03 | An external AI service may be needed to support AI-assisted email drafting.             | Confirm the technical approach, API availability, and any access or usage limitations during implementation planning. | The AI feature may require an alternative implementation or a revised plan. |

## 3 Project Organization
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

### 3 1 Team Structure and Roles
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

The team consists of five members and follows a Scrum-based workflow. The leader coordinates sprint planning, Jira task tracking, Spec Kit initialization, the build plan, and final integration. FE1, FE2, BE1, and BE2 take primary responsibility for their assigned areas while supporting other members when necessary.

Each task has one primary performer and a different reviewer. Team members are responsible for updating their task status, recording their work, documenting actual AI usage, and providing evidence of their contributions.

| Member | Student ID | Role or responsibilities | Availability |
| --- | --- | --- | --- |
 Le Duy Tai | 24120432       | Coordinates Jira, GitHub, Spec Kit setup, sprint schedule, build planning, and final integration. | Available to attend team meetings twice a week and regularly update project progress. |
| Tran Ngoc Truc Ly    | 24120376       | Defines user needs, stakeholder descriptions, and product positioning.                            | Available to work on project tasks outside class hours and attend meetings according to the team's schedule. |
| Nguyen Quang Huy    | 24120325       | Documents product features, alternatives, and workflow diagrams.                                  | Able to complete assigned tasks within agreed deadlines and attend scheduled team meetings.|
| Phan Le Thanh Nhan    | 24120400       | Defines project scope, assumptions, project organization, responsibilities, and risk management.  | Available to work according to the sprint schedule and report blockers or delays promptly. |
| Lam Tuan Khanh    | 24120337       | Defines non-functional requirements and consolidates weekly and AI usage reports.                 | Has strong English reading and writing skills, particularly in understanding English documentation and reviewing or editing project documents. |

### 3 2 Risk Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

The team will identify and monitor risks throughout the project. Risk likelihood and impact will be reviewed during sprint meetings. When a risk occurs or becomes more likely, the assigned owner will coordinate the appropriate response with the team and update the relevant Jira tasks when necessary.

| ID | Risk and cause | Likelihood | Impact | Mitigation | Contingency | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | **Member unavailability:** A team member may be unable to complete assigned tasks on time because of academic workload or unexpected circumstances. | Medium     | High   | Assign clear responsibilities, track progress in Jira, and report blockers early.                                                                    | Reassign or split the affected tasks with the leader's approval and adjust the schedule if necessary.                  | Le Duy Tai          |
| R02 | **Technical issues:** Integration problems or external AI service limitations may delay implementation.                                             | Medium     | High   | Agree on interfaces and acceptance criteria early, test integrations incrementally, and verify external service requirements before relying on them. | Prioritize core CRM workflows and consider a fallback for AI-assisted drafting if the external service is unavailable. | Phan Le Thanh Nhan   &   Lam Tuan Khanh |
| R03 | **Scope creep:** New feature requests or unclear requirements may increase workload beyond the agreed project scope.                                | Medium     | High   | Confirm the scope and feature list with the leader, document changes, and assess their impact before accepting them.                                 | Defer non-essential changes to a later sprint or exclude them from the current release after team agreement.           | Le Duy Tai          |

## 4 Project Plan
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

### 4 1 Scrum Process
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[Describe the sprint cadence and how work is tracked and reviewed. Each sprint lasts 2 to 3 weeks and includes one planning meeting for the next sprint, two weekly Scrum meetings, and one Sprint Review or Retrospective. Keep all Scrum meeting minutes in a single document. Use Scrum terminology throughout.]

[Define how your team decides a task is complete and how another member reviews it.]

### 4 2 Schedule Across Five Sprints
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

> The assignment recommends five sprints corresponding to PA1 through PA5, each lasting 2 to 3 weeks. Confirm actual dates with the course schedule. Include development, report writing, and self training as appropriate; sprint work may extend beyond the corresponding PA documents.

| Sprint | PA | Dates | Sprint goal | Planned tasks and outputs | Jira reference |
| --- | --- | --- | --- | --- | --- |
| 1 | PA1 | [Dates] | [Goal] | [Actual completed work and remaining items] | [Link] |
| 2 | PA2 | [Dates] | [Goal] | [Current tasks] | [Link] |
| 3 | PA3 | [Dates] | [Goal] | [Include plan and vision revision after TA feedback] | [Link] |
| 4 | PA4 | [Dates] | [Goal] | [Planned work] | [Link] |
| 5 | PA5 | [Dates] | [Goal] | [Integration, testing, and demo of all project features] | [Link] |

### 4 3 Detailed Tasks for the Upcoming Sprint
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

Sprint covered by the detailed plan: [Sprint number and dates].

> Give detailed tasks, assigned members, and due dates for the upcoming sprint. Retain Sprint 2 task records for this PA and align the plan with Jira. If planning ahead to Sprint 3, identify it explicitly and add its detailed task table. Each task must have one performer and a different reviewer.

| Jira key | Task and output | Performer | Reviewer | Due date | Dependencies | Completion criterion | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [Key] | [Task] | [One name] | [Different name] | [YYYY-MM-DD] | [Key or none] | [Verifiable criterion] | [Jira status] |
| [Key] | [Task] | [One name] | [Different name] | [YYYY-MM-DD] | [Key or none] | [Verifiable criterion] | [Jira status] |

### 4 4 Planned Tasks for Later Sprints
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

> Listing planned tasks is sufficient for later sprints. Assign members and detailed dates when each sprint begins.

| Sprint | Planned task | Expected output | Dependency |
| --- | --- | --- | --- |
| [Later sprint] | [Task] | [Output] | [Dependency] |
| [Later sprint] | [Task] | [Output] | [Dependency] |

### 4 5 Build Plan
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

Planned number of builds: [Count].

> Specify how many builds will be produced for testing and when. Add or remove rows to match the actual plan. Distribute builds across the five sprints so all features can be demonstrated in PA5; a build in every sprint is not explicitly required.

| Build ID | Sprint | Planned date | Included features | Tests and acceptance checks | Performer | Reviewer | Artifact or tag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B01 | [Sprint] | [Date] | [Feature IDs] | [Checks] | [Name] | [Different name] | [Link or tag] |
| B02 | [Sprint] | [Date] | [Feature IDs] | [Checks] | [Name] | [Different name] | [Link or tag] |
| [Final build] | 5 | [Date before demo] | [All project features] | [Full demo and acceptance checks] | [Name] | [Different name] | [Link or tag] |

### 4 6 Jira Consistency Check
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Check date | Jira evidence | Differences found | Resolution | Checked by |
| --- | --- | --- | --- | --- |
| [Date] | [Board link or screenshot] | [Differences or none] | [Action] | [Name] |

## Appendix A References
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Reference | Location | Use in this plan |
| --- | --- | --- |
| PA2 2026 assignment | [Course document location] | Required plan structure and deliverables |
| PA1 project proposal | [Path or URL] | [Project baseline] |
| Jira board | [URL] | Schedule and task status |
| [Other source] | [Path or URL] | [Purpose] |

## Appendix B AI Usage Notes
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[State where AI assisted this document, what the team independently supplied, and how it was edited and validated. Reference the relevant entry IDs in 04-AI-Usage-Report.md and evidence files.]
