# Vision Document
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Product / project | Nexus_CRM |
| Group | Group 07 |
| Assignment | PA3 2026 |
| Version / date | 1.5 / 2026-11-07 |
| Status | Final |

## 1. Introduction
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 1.1 Purpose
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

This document describes the PA3 vision for Nexus CRM: the problem it addresses, its users and stakeholders, the product boundary, its principal features, functional and quality requirements, and traceability to the PA3 use cases. It carries forward the PA2 product vision and records the PA3 scope changes documented in `Changes.md`. The document guides requirements analysis, design, implementation, and review; detailed interaction behavior remains in the feature specification and Part D use-case specifications.

### 1.2 Product scope
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

Nexus CRM is a web application for educational admissions teams. It supports Manager and Counselor accounts; public account registration; team and workload coordination; lead intake, assignment, and follow-up; a fixed admissions pipeline; course and intake information; placement-test and trial-class appointments; student, guardian, and enrollment records; role-appropriate reporting; and AI-assisted email drafting.

Manager and Counselor are the staff account roles. Prospective students and guardians are represented in CRM records but do not use the system directly. Public registration allows a person to choose an initial Manager or Counselor role and activates the account immediately. After registration, a Manager may promote a Counselor to Manager. Managers manage Counselor access, role, team membership, and account status within their authorized scope; users manage their own personal profile. Manager-created account creation is out of scope.

Lead assignment is performed manually. Under F03/UC-008, all Managers may view unassigned leads across the organization and assign them to an active Counselor on their own team; reassignment is limited to leads and Counselors within the Manager's team. Assignment supports up to 50 leads atomically. Reassignment transfers open tasks and scheduled appointments; completed work and historical records remain associated with the lead. Team disbandment is atomic and records a final workload snapshot before processing; workload history remains accessible. The six pipeline stages are New, Contacted, Consulting, Trial, Enrolled, and Lost. Managers cannot add or redefine stages. Lost requires a reason; reopening Lost to New is a Manager action. AI drafts are temporary to the current interaction and are reviewed, edited, copied, and sent manually by the user; the system does not autosave, retain draft history, or send emails automatically.

Payment processing, student/guardian login, automatic email delivery, predictive course recommendations, user-defined pipeline stages, and CSV/XLSX bulk Lead import are outside this vision's scope. Bulk import is removed from the product, not deferred to PA4 or PA5. Lead intake uses the Create Lead form.

### 1.3 References
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Reference | Version / date | Used for |
|---|---|---|
| PA2 Vision Document | 1.0 / 2026-10-24 | Baseline problem, users, needs, product features, workflows, and NFR targets. |
| PA3 `Changes.md` | Current PA3 working copy | Recorded changes to public registration, account authority, team assignment, disbandment, and workload snapshots. |
| PA3 Use-Case Model, Part C | Current PA3 working copy | Use-case inventory and functional traceability. |
| PA3 Use-Case Specifications, Part D | Current PA3 working copy | Detailed use-case behavior and acceptance scenarios. |
| `src/specs/006-pa3-lead-management/spec.md` | Current PA3 working copy | Detailed lead-management requirements FR-001–FR-017. |
| PA1 Existing App Survey, as cited in PA2 Vision | Group 07 PA1 submission | Recorded observations of OnePageCRM and HubSpot; not an independent assessment of their current products. |

## 2. Positioning
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.1 Problem statement
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Prompt | Team's evidence-based answer |
|---|---|
| The problem of... | Prospective-student information is spread across sources, making it hard to consolidate, classify, and track. Assignment and consultation tracking can be inconsistent, and manual work raises the risk of missed leads and follow-ups. |
| Affects... | Educational organizations, admissions Managers, Counselors, prospective students, and their parents or guardians. |
| The impact of which is... | Managers have limited visibility into lead progress and Counselor workload. Staff spend time reconciling information, and delayed or missed follow-up can reduce enrollment opportunities and affect admissions outcomes. |
| A successful solution would... | Centralize lead information, make ownership and authorized access clear, record consultation and task history, support the admissions journey through enrollment, reduce repeated manual work, and provide reliable operational reporting. |

### 2.2 Product position statement
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

For educational organizations whose admissions teams need to manage prospective-student information and follow-up, Nexus CRM is a web-based admissions CRM that connects lead intake, counseling, course and intake information, appointments, and enrollment in one role-controlled workflow. Unlike the general-purpose CRM alternatives observed in the PA1 survey, Nexus CRM is organized around education admissions, including student and guardian records and the lead-to-enrollment journey. This is a product distinction, not a claim that Nexus CRM has been proven superior to those alternatives.

## 3. Stakeholder and user descriptions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 3.1 Stakeholder summary
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Stakeholder | Description / interest | Responsibilities or influence |
|---|---|---|
| Educational institution / Board | Organization deploying the system. | Sets admissions goals and cares about efficiency, data consistency, privacy, and security. |
| Admissions Manager | Coordinates admissions operations and the counseling team. | Manages Counselor access and team membership within scope; assigns leads; monitors work; manages course/intake information and reviews results. |
| Counselor | Staff member who advises prospective students. | Works with authorized leads, records consultations, updates progress, manages follow-up, and supports enrollment. |
| Prospective customers and students | People being advised or registering for courses; they do not log in. | Need timely, accurate course information and appropriate protection of personal data. |
| Parents / guardians | Contacts linked to student records; they do not log in. | Need accurate contact and enrollment records and appropriate protection of personal data. |
| Development team | Five members delivering the course project. | Aligns requirements, designs, implements, tests, and documents the agreed scope. |
| Lecturers and teaching assistants | Course instructors and evaluators. | Provide guidance, feedback, and assessment of project deliverables. |

### 3.2 User summary
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| User / actor | Description | Goals and responsibilities | Represented stakeholder |
|---|---|---|---|
| Manager | Admissions staff member with management responsibilities. | Manages staff access and teams within authorized scope; manually assigns/reassigns leads; monitors workload and admissions progress; manages courses/intakes; reviews reports. | Admissions Manager |
| Counselor | Staff member who directly advises prospective students. | Works with accessible leads; records consultations; tracks tasks and appointments; updates permitted lead information and progress; supports enrollment; reviews and manually sends AI-assisted drafts. | Counselor |
| AI service | Optional external service used to generate a draft from permitted CRM context. | Returns draft content when available; does not make admissions decisions or send email. | External system |
| Prospective student / guardian | Person represented by CRM data. | Receives counseling and may be linked to student/enrollment records; has no direct system account under this scope. | Prospective customers, students, parents/guardians |

### 3.3 User environments
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| User / actor | Devices, OS, and access context | Usage conditions / constraints | Other systems or integrations |
|---|---|---|---|
| Manager and Counselor | Desktop or laptop, Windows 10/11, Chrome or Edge. | Web application used in an admissions office or counseling department; stable network and basic browser/form skills assumed. Initial target viewports: 1280×720 and 1920×1080. | Optional AI provider for draft generation; user's external email client for manual sending. |
| AI service | External API if selected by the team. | Availability, credentials, and quotas may affect draft generation; CRM core functions should remain usable during an outage. | AI provider selected by the implementation team. |
| Prospective student / guardian | No direct application environment. | Information is entered and maintained by authorized staff. | No direct login or self-service portal in this scope. |

### 3.4 Key stakeholder and user needs
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Need ID | User / stakeholder | Need | Priority | Evidence / source |
|---|---|---|---|---|
| N01 | Manager, Counselor | Access admissions information and perform tasks within authorized responsibilities while protecting organizational and personal data. | Required | PA2 Vision N01; PA3 account and access use cases. |
| N02 | Manager, Counselor | Identify lead ownership clearly and coordinate team workload, assignment, reassignment, and workload history. | Required | PA2 Vision N02; `Changes.md` F02 update and PA3 F02 use cases. |
| N03 | Manager, Counselor | Keep centralized lead information accurate and easy to enter, search, update, and classify without unnecessary duplication. | Required | PA2 Vision N03; lead-management specification and Part D. |
| N04 | Manager, Counselor | Understand each lead's stage and progress history and the reason an opportunity was lost. | Required | PA2 Vision N04; F04 use cases. |
| N05 | Manager, Counselor | Find accurate course and intake information, including suitability and available capacity. | Required | PA2 Vision N05; course and intake feature scope. |
| N06 | Manager, Counselor | Maintain consultation continuity and complete follow-up work on time, including after ownership changes. | Required | PA2 Vision N06; F02/F03/F06 scope and use cases. |
| N07 | Counselor, students, guardians | Complete enrollment with accurate student and guardian information, preserve relevant lead data, and respect intake capacity. | Required | PA2 Vision N07; F07 scope. |
| N08 | Institution, Manager, Counselor | Access reliable admissions results and workload information appropriate to each user's responsibilities. | Required | PA2 Vision N08; F08 scope and confirmed metrics in F08/UC-001. |
| N09 | Counselor and Manager | Prepare relevant emails efficiently while retaining control over content and sending. | Required | PA2 Vision N09; F09 use cases and transient-draft decision. |

### 3.5 Alternatives and competitors
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

The PA1 survey recorded observations of OnePageCRM and HubSpot CRM. It examined general CRM patterns such as contact profiles, ownership, tasks, activity histories, pipelines, dashboards, and reporting. Those observations are based on the submitted survey and screenshots; this Vision does not claim the products' current capabilities were independently rechecked.

| Alternative | Relevant capabilities observed in PA1 | Adaptation opportunity for Nexus CRM | Evidence |
|---|---|---|---|
| OnePageCRM | Contact profiles, action stream/next action, activities, sales pipeline, catalog items, dashboards, and reports. | Organize records around education leads, learning needs, courses/intakes, appointments, and student/guardian enrollment. | PA1 Existing App Survey, Section 2.2, as cited in PA2 Vision. |
| HubSpot CRM | Contact ownership and filters, staff/team settings, tasks, configurable pipelines, audit logs, dashboards, and reports. | Provide an admissions-focused workflow with fixed stages, education-specific records, appointment outcomes, and role-scoped views. | PA1 Existing App Survey, Section 2.3, as cited in PA2 Vision. |

Nexus CRM may adapt clear record layouts, owner and status filters, visible follow-up deadlines, chronological histories, and understandable empty states. The PA1 survey does not establish that either alternative lacks education-specific features.

## 4. Product overview
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 4.1 Product perspective
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

Nexus CRM is a web-based CRM for educational admissions. It provides a shared workspace for Managers and Counselors to manage lead records, ownership, admissions progress, interaction and task history, course and intake information, appointments, enrollment records, and reports. Server-side authorization limits access and actions according to role, team, and assigned scope.

Public registration creates an active Manager or Counselor account based on the registrant's selection. Managers administer Counselor access, role, team membership, and account status within their authority; users update their own personal profiles. Lead ownership is assigned manually by a Manager. Reassignment moves open tasks and future appointments to the new Counselor while preserving completed work and history. Team disbandment must capture the final workload snapshot before processing and complete atomically.

An optional external AI service may generate email drafts from only the CRM information the requesting user is authorized to access. Drafts exist only for the current interaction, require human review, and are copied and sent manually by the user. The application does not send emails automatically. Hosting, database technology, and the AI provider are implementation dependencies to be confirmed by the team.

### 4.2 Assumptions and dependencies
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| ID | Assumption / dependency | Impact if false or unavailable | Validation / owner |
|---|---|---|---|
| A01 | Managers and Counselors can use a supported desktop browser and stable network connection. | Users may not be able to access the application reliably; supported environments may need revision. | Confirm during requirements review and compatibility verification; team. |
| A02 | The two-role model and server-side scope rules remain the access-control baseline. | Account, team, and data-access requirements would need revision. | Reconcile Part B, Part C, Part D, and implementation permissions; team. |
| A03 | An appropriate AI service can be accessed if external AI is selected. | Draft generation may need a mock service or revised scope; other CRM functions should remain available. | Confirm provider, credentials, terms, and quotas; technical team. |
| A04 | The PA3 feature and use-case baseline may be refined after team/instructor feedback. | Unaligned changes may create rework or affect schedule. | Review and record approved changes; project team. |
| D01 | A compatible browser and running hosting environment are required. | Users cannot access the application. | Confirm deployment environment; implementation team. |
| D02 | Persistent storage is required for leads, teams, users, interactions, tasks, courses, students, and enrollments. | Operational data cannot be retained or retrieved. | Confirm storage design; backend team. |
| D03 | AI draft generation depends on provider availability, valid credentials, and quota if an external provider is used. | Draft generation may fail or be delayed; core CRM functions must remain usable. | Confirm provider and graceful-degradation behavior; backend/AI integration owner. |

## 5. Product features and functional requirements
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

Nexus CRM has nine feature groups, F01–F09. The functional requirements define the system behavior within this scope. Each feature group links to its use cases, and Section 7 maps every numbered FR to the corresponding use case(s). Detailed scenarios and exceptions are specified in the linked use cases.

| Feature ID | Feature | Main users | Priority | Scope summary | Linked Part D use cases |
|---|---|---|---|---|---|
| F01 | Authentication & Account Management | Manager, Counselor, registrant | Required | Public self-registration; sign-in/out; personal profile; scoped Manager management of Counselor role/access, team membership, and account status. No Manager-created accounts. | [UC-001](../D_Use_Case_Specifications/F01/UC-001_Register.md), [UC-002](../D_Use_Case_Specifications/F01/UC-002_Login.md), [UC-003](../D_Use_Case_Specifications/F01/UC-003_Logout.md), [UC-004](../D_Use_Case_Specifications/F01/UC-004_Update_Personal_Profile.md), [UC-005](../D_Use_Case_Specifications/F01/UC-005_Edit_Staff_Account.md) |
| F02 | Team & Assignment Management | Manager, Counselor | Required | Team lifecycle and workload views/history; F02/UC-001 provides team scope used by F03 assignment. Assignment permissions and workflow are specified in F03/UC-008. | [UC-001](../D_Use_Case_Specifications/F02/UC-001_Manage_Teams.md), [UC-004](../D_Use_Case_Specifications/F02/UC-004_View_Workload.md); assignment/reassignment: [F03/UC-008](../D_Use_Case_Specifications/F03/UC-008_Assign_Reassign_Leads.md) |
| F03 | Lead Management | Manager, Counselor | Required | Manual lead intake, duplicate handling, scoped search/list/detail/edit/archive, and assignment/reassignment. Counselors own leads they create; Managers select an active Counselor on their team during creation. F03/UC-008 lets all Managers view unassigned leads across the organization and assign them to an active Counselor on their own team; reassignment is limited to the Manager's team. | [UC-001](../D_Use_Case_Specifications/F03/UC-001_Create_Lead.md), [UC-002](../D_Use_Case_Specifications/F03/UC-002_View_Lead_List.md), [UC-003](../D_Use_Case_Specifications/F03/UC-003_View_Lead_Detail.md), [UC-004](../D_Use_Case_Specifications/F03/UC-004_Edit_Lead.md), [UC-006](../D_Use_Case_Specifications/F03/UC-006_Archive_Lead.md), [UC-007](../D_Use_Case_Specifications/F03/UC-007_Quick_Search_Lead.md), [UC-008](../D_Use_Case_Specifications/F03/UC-008_Assign_Reassign_Leads.md) |
| F04 | Admission Pipeline Management | Manager, Counselor | Required | Fixed six-stage pipeline, controlled transitions and stage history, Lost reason, and Manager-only reopening from Lost to New. No custom stage creation. | [UC-001](../D_Use_Case_Specifications/F04/UC-001_Pipeline_Transition.md), [UC-002](../D_Use_Case_Specifications/F04/UC-002_Trial_Result.md), [UC-003](../D_Use_Case_Specifications/F04/UC-003_View_Pipeline_History.md) |
| F05 | Course Management | Manager, Counselor | Required | Course and intake information, capacity, and rule-based course suggestions; not predictive AI recommendations. | [UC-001](../D_Use_Case_Specifications/F05/UC-001_Course_Catalog.md), [UC-002](../D_Use_Case_Specifications/F05/UC-002_Intake_Management.md), [UC-003](../D_Use_Case_Specifications/F05/UC-003_Search_Course.md), [UC-004](../D_Use_Case_Specifications/F05/UC-004_Course_Suggestion.md) |
| F06 | Activity & Task Management | Manager, Counselor | Required | Interaction history, follow-up tasks, deadlines, overdue status, and placement-test/trial-class appointment scheduling in lead context. | [UC-001](../D_Use_Case_Specifications/F06/UC-001_Log_Lead_Interaction.md), [UC-002](../D_Use_Case_Specifications/F06/UC-002_Manage_Follow_Up_Tasks.md), [UC-003](../D_Use_Case_Specifications/F06/UC-003_Schedule_Placement_and_Trial.md) |
| F07 | Student & Enrollment Management | Manager, Counselor | Required | Lead-to-student conversion, guardian links, intake registration, capacity/duplicate checks, registration history, and Manager cancellation of class registration. No payment processing. | [UC-001](../D_Use_Case_Specifications/F07/UC-001_Convert_Lead_To_Student.md), [UC-002](../D_Use_Case_Specifications/F07/UC-002_Enroll_Class_Intake.md), [UC-003](../D_Use_Case_Specifications/F07/UC-003_Cancel_Class_Registration.md) |
| F08 | Admissions Dashboard & Reporting | Manager, Counselor | Required | Read-only reports for lead stages, admissions results, lead conversion, Lost reasons, Counselor workload/outcomes/tasks, registrations by course/class, and class capacity. Managers see data in their authorized scope; Counselors see their own work and general class information, not other Counselors’ results or student personal data. | [UC-001](../D_Use_Case_Specifications/F08/UC-001_Admissions_Dashboard.md) |
| F09 | AI Email Draft Assistant | Manager, Counselor | Required | Contextual consultation, follow-up, appointment-confirmation, and trial-reminder drafts; current-interaction only; human review/edit/copy and manual send; no autosave/history or automatic delivery. | [UC-002](../D_Use_Case_Specifications/F09/UC-002_Generate_AI_Draft.md) |

### 5.1 Functional requirements
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Requirement ID | Functional requirement | Actor(s) | Priority | Acceptance condition |
|---|---|---|---|---|
| FR-001 | The system shall create leads with valid contact details and source; course interests may be recorded when provided. A Counselor-created Lead shall be assigned to that Counselor automatically. A Manager-created Lead shall be assigned to an active Counselor on the Manager's team during creation, as specified in F03/UC-001. | Counselor, Manager | High | A valid lead is saved in New with an initial history event; a Counselor-created Lead is immediately accessible to its creator, and a Manager-created Lead is assigned to an active Counselor on the Manager's team. |
| FR-002 | The system shall normalize contact values and check organization leads, including archived records, for possible matches. | Counselor, Manager | High | Possible matches trigger confirmation before save. |
| FR-003 | The system shall warn about possible learner or shared-guardian matches without disclosing another lead's identity or contact details. | Counselor, Manager | High | The warning is generic and requires explicit confirmation. |
| FR-004 | The system shall enforce organization and role-based lead access on the server. | Counselor, Manager | High | Counselors see leads assigned to them and may view a previously assigned Lead in read-only mode after transfer, without access to its tasks or appointments. Managers access leads within their team and may view unassigned leads across the organization for assignment; the assignee must be an active Counselor on the Manager's team. |
| FR-005 | The system shall provide a paginated active-lead list, newest first, with masked contacts. | Counselor, Manager | High | Results are scoped, paginated, and contact values masked. |
| FR-006 | The system shall combine supported keyword, stage, owner or unassigned status, date, and source filters within the caller's scope; the unassigned filter is Manager-only. | Counselor, Manager | High | Supplied filters apply together without widening access scope. |
| FR-007 | The system shall search supported fields across accessible active leads. | Counselor, Manager | High | Results exclude archived and inaccessible leads. |
| FR-008 | The system shall show lead details and authorized actions only after validating access. | Counselor, Manager | High | Authorized users see details; inaccessible records disclose no protected data. |
| FR-009 | The system shall allow permitted profile/context edits while protecting owner, stage, archive, creator, and history fields from generic editing. | Counselor, Manager | High | Allowed edits save; protected fields cannot be changed through generic edit. |
| FR-010 | The system shall enforce the approved stage-transition matrix, terminal Enrolled stage, and required Lost reasons. | Counselor, Manager | High | Invalid transitions and reasonless Lost/reopen requests are rejected. |
| FR-011 | The system shall append immutable actor, time, from-stage, and to-stage history for successful stage changes. | Counselor, Manager | High | Each committed transition has a corresponding history event. |
| FR-012 | The system shall soft-archive eligible non-Enrolled leads and exclude them from active views while retaining them for duplicate checks. | Manager | Medium | Archived data/history remain available to authorized duplicate checks; active list/search omits the lead. |
| FR-013 | The system shall support single and bulk assignment or reassignment of leads, up to 50 records. All Managers may view unassigned leads across the organization and assign them to an active Counselor on their own team. Reassignment is limited to leads and Counselors within the Manager's team, as specified in F03/UC-008. | Manager | High | Invalid, unauthorized, stale, or partial assignment is rejected atomically. Assignment is manual; the system does not auto-assign. |
| FR-014 | The system shall record each ownership handover with prior/new owner, actor, time, note, and operation ID. | Manager | High | Every committed owner change has an attributable event and preserves prior history. |
| FR-015 | The system shall show Counselor workload, transfer open tasks and future appointments on reassignment, and notify the new and former Counselors after commit. | Manager | High | Work transfers atomically; completed work/history remain; notification intent is retried after commit. |
| FR-016 | The system shall audit each committed lead mutation in the same transaction as the business change. | Counselor, Manager | High | Audit failure rolls back the mutation and required history. |
| FR-017 | The system shall distinguish validation, authorization, not-found, conflict, and operational failures without leaking protected data. | Counselor, Manager | High | Each failure returns its safe, documented category. |
| FR-018 | The system shall allow an unauthenticated person to register with an email and password and select an initial Manager or Counselor role, without organization or email-domain restriction. A successful registration activates the account immediately and redirects to Login; duplicate email is rejected. After registration, only a Manager may promote a Counselor to Manager. | Public registrant, Manager | High | A valid registration creates one active account with the chosen initial role and redirects to Login; duplicate email is rejected; a Counselor cannot promote roles. |
| FR-019 | The system shall keep a generated email draft only for the current interaction. It shall not autosave drafts, provide draft history, or support later retrieval; the user reviews, edits, copies, and sends manually. | Manager, Counselor | High | Leaving the interaction makes the draft unavailable for retrieval; the application never sends it automatically. |
| FR-020 | The system shall authenticate registered Managers and Counselors using email and password and establish a session only for an active account, with access limited to the user's role and scope. | Manager, Counselor | Required | Invalid credentials and deactivated accounts are denied; after five consecutive incorrect passwords, login is blocked for one hour. |
| FR-021 | The system shall end the current authenticated session when a Manager or Counselor logs out and redirect the user to Login. | Manager, Counselor | Required | The ended session cannot access protected CRM functions. |
| FR-022 | The system shall allow an authenticated user to update their own personal profile fields without changing their role. | Manager, Counselor | Required | Submitted permitted profile changes are saved; role changes through profile editing are rejected. |
| FR-023 | The system shall allow a Manager to update a Counselor account's role/access permissions, team membership, and account status within the Manager's authorized scope. | Manager | Required | Changes outside scope or attempts to edit personal profile fields through staff management are rejected; Manager accounts cannot be deactivated. |
| FR-024 | The system shall allow an authorized Manager to create, edit, or disband teams within scope. Disbandment shall capture the final workload snapshot first and atomically mark the team Disbanded, remove team associations, preserve Lead-to-Counselor ownership and history, close open tasks, cancel future appointments with reason Team disbanded, and record the audit event. | Manager | Required | If any disbandment step fails, all changes and the snapshot roll back; the team remains active. |
| FR-025 | The system shall show Active Leads, Open Tasks, and Overdue Tasks for a Manager's authorized teams and per-Counselor scope, and a Counselor's own workload including when not assigned to a team. | Manager, Counselor | Required | Active teams show a current snapshot; a disbanded team shows its final pre-processing snapshot; viewing workload does not mutate records. |
| FR-026 | The system shall let authorized staff record placement-test or trial-class results linked to the lead and appointment, including proficiency score, recommended level, and instructor comments. | Manager, Counselor | Required | Saved results are available in the related lead/appointment context and do not automatically enroll the lead. |
| FR-027 | The system shall show the chronological stage-transition history for an accessible lead, including prior/new stage, actor, timestamp, and required justification. | Manager, Counselor | Required | The history is read-only and contains all recorded transitions in order. |
| FR-028 | The system shall let Managers create, update, and deactivate course-catalog entries, including course program, curriculum, learning level, and base tuition; Counselors have read-only catalog access. | Manager, Counselor | Required | Unauthorized Counselor changes are rejected; saved catalog information is available for authorized lookup. |
| FR-029 | The system shall let Managers create and update course intakes, schedules, start/end dates, and capacity while enforcing occupancy no greater than capacity. | Manager | Required | A capacity reduction below existing occupancy is rejected; valid updates preserve the capacity invariant. |
| FR-030 | The system shall let authorized staff search and filter courses and view current associated intake schedules, capacities, and remaining seats. | Manager, Counselor | Required | Results show current availability and do not allow this read-only use case to reserve a seat or enroll a student. |
| FR-031 | The system shall generate explainable, rule-based course suggestions from a lead's recorded learning needs, placement assessment, and schedule preferences against available courses/intakes. | Manager, Counselor | Required | Each suggestion includes match reasons; the process uses no predictive AI, reserves no seat, and performs no enrollment. |
| FR-032 | The system shall let authorized staff record a lead interaction and view the lead's chronological activity timeline. | Manager, Counselor | Required | A non-empty interaction summary within the specified length is saved with type, actor, and Asia/Ho_Chi_Minh timestamp and appears in the timeline. |
| FR-033 | The system shall let authorized staff create and manage follow-up tasks with title, priority, due date/time, instructions, status, and audit history, and identify overdue pending tasks. | Manager, Counselor | Required | New tasks require a future deadline; pending tasks with deadline earlier than now are flagged overdue; completion/rescheduling is recorded. |
| FR-034 | The system shall let authorized staff schedule placement tests and trial classes for a lead, prevent overlapping scheduled appointments for the student or assigned proctor, and record the appointment in the lead timeline. | Manager, Counselor | Required | End time must be after start time; conflicting appointments are rejected; a reminder task is created for the Counselor. |
| FR-035 | The system shall convert an eligible lead into a student record and link a Guardian profile using validated student and guardian information while protecting records outside the user's scope. | Manager, Counselor | Required | The student receives a unique ID; duplicate/shared-guardian checks do not disclose another student's protected information. |
| FR-036 | The system shall enroll a student in an available class intake by atomically validating capacity and duplicate active registration, creating the registration, allocating one seat, changing the lead stage to Enrolled, and recording audit/history. | Manager, Counselor | Required | Any failure rolls back the complete transaction; concurrent requests cannot exceed intake capacity or create duplicate active registrations. |
| FR-037 | The system shall allow a Manager to cancel an active class registration with a required reason, release one seat, retain the registration history, and record the action in the audit log. | Manager | Required | Cancellation does not revert the associated lead's terminal Enrolled stage; an unauthorized or reasonless request is rejected. |
| FR-038 | The system shall provide read-only admissions reports for current lead stages, admissions results, lead conversion, Lost reasons, Counselor workload/outcomes/tasks, registrations by course/class, and class capacity. | Manager, Counselor | Required | Managers see only authorized management-scope data; Counselors see their own work and general class information, not other Counselors' results or student personal data; filters, calculations, and displayed tables/charts follow F08/UC-001. |

FR-001–FR-038 define the functional requirements of Nexus CRM. The linked use-case specifications describe the corresponding user interactions, exceptions, and interface behavior.

## 6. Non-functional requirements
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

These are target requirements carried forward from PA2, not claims that the system has already passed verification.

| NFR ID | Quality attribute / constraint | Requirement | Rationale | Verification method |
|---|---|---|---|---|
| NFR-001 | Accessibility | Core staff workflows shall conform to WCAG 2.1 Level AA; no critical or serious automated accessibility violations shall remain on verified pages. | Core CRM tasks should be usable by staff with varied access needs. | Scan login, lead, task, report, and draft-review pages; supplement with keyboard checks and record findings. |
| NFR-002 | Performance | At 10 concurrent authenticated users and representative data (10,000 leads, 1,000 students), standard reads/writes shall be at or below 2 seconds p95; search and filtered lists at or below 3 seconds p95. | Support responsive daily CRM work. | Repeatable load tests with at least 100 measured requests per operation; report p50/p95/p99 and error rate. |
| NFR-003 | Security and access control | Role, team, and ownership checks shall be enforced server-side; unauthorized cross-scope reads/writes and role/owner escalation shall be denied. Secrets and credentials shall not appear in logs or client-visible errors. | Protect personal and organizational data. | Positive/negative API and UI checks, including identifier tampering and unauthorized AI-context requests; inspect logs/errors. |
| NFR-004 | Compatibility | Support the current stable and immediately preceding major Chrome and Edge releases on Windows 10/11 at 1280×720 and 1920×1080. | Match the initial target user environment. | Execute core workflow checklist in supported browser/version and viewport combinations; record evidence. |
| NFR-005 | Reliability and data integrity | Acknowledged lead, interaction, task, and registration changes shall persist after reload. Failed/replayed enrollment shall not create duplicate or partial records or allocate unavailable capacity. | Preserve trustworthy operational records. | Persistence checks; enrollment rollback/retry and concurrent last-seat scenarios; compare record and capacity totals. |
| NFR-006 | AI responsiveness and graceful degradation | Draft generation shall complete or return a timeout within 20 seconds. Provider outage, timeout, quota exhaustion, or invalid response shall produce a clear error while non-AI CRM functions remain usable. | Keep AI assistance bounded and prevent provider failure from interrupting core work. | Simulate success, timeout, outage, invalid response, and quota exhaustion. |
| NFR-007 | Auditability | Each audited event shall record actor, action, affected record ID, and an offset-aware Asia/Ho_Chi_Minh timestamp; tested in-scope events shall have 100% audit coverage. Unauthorized users shall not read restricted audit data. | Support accountability and history review. | Perform in-scope events, inspect audit fields, and verify denied access where applicable. |

## 7. Traceability to use cases
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Requirement ID | Use-case ID(s) | Notes / coverage status |
|---|---|---|
| FR-001 | [F03/UC-001](../D_Use_Case_Specifications/F03/UC-001_Create_Lead.md) | Form-based creation; Counselor becomes owner, while Manager selects an active Counselor on the Manager's team during creation. |
| FR-002 | [F03/UC-001](../D_Use_Case_Specifications/F03/UC-001_Create_Lead.md), [F03/UC-004](../D_Use_Case_Specifications/F03/UC-004_Edit_Lead.md) | Normalized duplicate candidates, including archived records. |
| FR-003 | [F03/UC-001](../D_Use_Case_Specifications/F03/UC-001_Create_Lead.md), [F03/UC-004](../D_Use_Case_Specifications/F03/UC-004_Edit_Lead.md) | Privacy-safe duplicate warning. |
| FR-004 | [F03/UC-001](../D_Use_Case_Specifications/F03/UC-001_Create_Lead.md), [F03/UC-002](../D_Use_Case_Specifications/F03/UC-002_View_Lead_List.md), [F03/UC-003](../D_Use_Case_Specifications/F03/UC-003_View_Lead_Detail.md), [F03/UC-004](../D_Use_Case_Specifications/F03/UC-004_Edit_Lead.md), [F03/UC-006](../D_Use_Case_Specifications/F03/UC-006_Archive_Lead.md), [F03/UC-007](../D_Use_Case_Specifications/F03/UC-007_Quick_Search_Lead.md), [F03/UC-008](../D_Use_Case_Specifications/F03/UC-008_Assign_Reassign_Leads.md), [F04/UC-001](../D_Use_Case_Specifications/F04/UC-001_Pipeline_Transition.md) | Shared server-side organization/role scope. |
| FR-005 | [F03/UC-002](../D_Use_Case_Specifications/F03/UC-002_View_Lead_List.md) | Scoped active list, pagination, masked contacts. |
| FR-006 | [F03/UC-002](../D_Use_Case_Specifications/F03/UC-002_View_Lead_List.md) | Combined filters preserve scope. |
| FR-007 | [F03/UC-007](../D_Use_Case_Specifications/F03/UC-007_Quick_Search_Lead.md) | Search across accessible active leads. |
| FR-008 | [F03/UC-003](../D_Use_Case_Specifications/F03/UC-003_View_Lead_Detail.md) | Access validated before detail disclosure. |
| FR-009 | [F03/UC-004](../D_Use_Case_Specifications/F03/UC-004_Edit_Lead.md) | Permitted profile/context changes; protected fields excluded. |
| FR-010 | [F04/UC-001](../D_Use_Case_Specifications/F04/UC-001_Pipeline_Transition.md) | Approved transition matrix and Lost reason rules. |
| FR-011 | [F03/UC-001](../D_Use_Case_Specifications/F03/UC-001_Create_Lead.md), [F04/UC-001](../D_Use_Case_Specifications/F04/UC-001_Pipeline_Transition.md) | Initial stage and transition history. |
| FR-012 | [F03/UC-006](../D_Use_Case_Specifications/F03/UC-006_Archive_Lead.md) | Soft archive; retained for duplicate checks. |
| FR-013 | [F03/UC-008](../D_Use_Case_Specifications/F03/UC-008_Assign_Reassign_Leads.md) | All Managers may view unassigned leads across the organization and assign them to an active Counselor on their own team; reassignment is limited to the Manager's team. Single and bulk requests support 1–50 leads and commit atomically with authorization and concurrency checks. |
| FR-014 | [F03/UC-008](../D_Use_Case_Specifications/F03/UC-008_Assign_Reassign_Leads.md) | Ownership handover attribution. |
| FR-015 | [F03/UC-008](../D_Use_Case_Specifications/F03/UC-008_Assign_Reassign_Leads.md) | Workload, open-work transfer, and post-commit notification. |
| FR-016 | [F03/UC-001](../D_Use_Case_Specifications/F03/UC-001_Create_Lead.md), [F03/UC-004](../D_Use_Case_Specifications/F03/UC-004_Edit_Lead.md), [F03/UC-006](../D_Use_Case_Specifications/F03/UC-006_Archive_Lead.md), [F03/UC-008](../D_Use_Case_Specifications/F03/UC-008_Assign_Reassign_Leads.md), [F04/UC-001](../D_Use_Case_Specifications/F04/UC-001_Pipeline_Transition.md) | Transactional audit semantics. |
| FR-017 | [F03/UC-001](../D_Use_Case_Specifications/F03/UC-001_Create_Lead.md), [F03/UC-002](../D_Use_Case_Specifications/F03/UC-002_View_Lead_List.md), [F03/UC-003](../D_Use_Case_Specifications/F03/UC-003_View_Lead_Detail.md), [F03/UC-004](../D_Use_Case_Specifications/F03/UC-004_Edit_Lead.md), [F03/UC-006](../D_Use_Case_Specifications/F03/UC-006_Archive_Lead.md), [F03/UC-007](../D_Use_Case_Specifications/F03/UC-007_Quick_Search_Lead.md), [F03/UC-008](../D_Use_Case_Specifications/F03/UC-008_Assign_Reassign_Leads.md), [F04/UC-001](../D_Use_Case_Specifications/F04/UC-001_Pipeline_Transition.md) | Shared safe error behavior. |
| FR-018 | [F01/UC-001](../D_Use_Case_Specifications/F01/UC-001_Register.md) | Public registration with registrant-selected initial role and immediate activation. |
| FR-019 | [F09/UC-002](../D_Use_Case_Specifications/F09/UC-002_Generate_AI_Draft.md) | Transient draft; no saved history or later retrieval. |
| FR-020 | [F01/UC-002](../D_Use_Case_Specifications/F01/UC-002_Login.md) | Authentication, active-account check, scoped session, and login lockout. |
| FR-021 | [F01/UC-003](../D_Use_Case_Specifications/F01/UC-003_Logout.md) | Logout invalidates the current session. |
| FR-022 | [F01/UC-004](../D_Use_Case_Specifications/F01/UC-004_Update_Personal_Profile.md) | Personal profile editing; role cannot be self-changed. |
| FR-023 | [F01/UC-005](../D_Use_Case_Specifications/F01/UC-005_Edit_Staff_Account.md) | Manager-controlled Counselor role/access, team, and status updates. |
| FR-024 | [F02/UC-001](../D_Use_Case_Specifications/F02/UC-001_Manage_Teams.md) | Team lifecycle; atomic disbandment and workload snapshot. |
| FR-025 | [F02/UC-004](../D_Use_Case_Specifications/F02/UC-004_View_Workload.md) | Scoped team and personal workload views. |
| FR-026 | [F04/UC-002](../D_Use_Case_Specifications/F04/UC-002_Trial_Result.md) | Placement-test/trial results. |
| FR-027 | [F04/UC-003](../D_Use_Case_Specifications/F04/UC-003_View_Pipeline_History.md) | Chronological, read-only stage history. |
| FR-028 | [F05/UC-001](../D_Use_Case_Specifications/F05/UC-001_Course_Catalog.md) | Course catalog management. |
| FR-029 | [F05/UC-002](../D_Use_Case_Specifications/F05/UC-002_Intake_Management.md) | Intake schedules and capacity. |
| FR-030 | [F05/UC-003](../D_Use_Case_Specifications/F05/UC-003_Search_Course.md) | Course search and seat availability. |
| FR-031 | [F05/UC-004](../D_Use_Case_Specifications/F05/UC-004_Course_Suggestion.md) | Explainable rule-based course suggestions. |
| FR-032 | [F06/UC-001](../D_Use_Case_Specifications/F06/UC-001_Log_Lead_Interaction.md) | Lead interaction timeline. |
| FR-033 | [F06/UC-002](../D_Use_Case_Specifications/F06/UC-002_Manage_Follow_Up_Tasks.md) | Follow-up tasks and overdue handling. |
| FR-034 | [F06/UC-003](../D_Use_Case_Specifications/F06/UC-003_Schedule_Placement_and_Trial.md) | Placement/trial appointment scheduling and conflict checks. |
| FR-035 | [F07/UC-001](../D_Use_Case_Specifications/F07/UC-001_Convert_Lead_To_Student.md) | Lead conversion and guardian linkage. |
| FR-036 | [F07/UC-002](../D_Use_Case_Specifications/F07/UC-002_Enroll_Class_Intake.md) | Atomic class-intake enrollment. |
| FR-037 | [F07/UC-003](../D_Use_Case_Specifications/F07/UC-003_Cancel_Class_Registration.md) | Manager cancellation of class registration. |
| FR-038 | [F08/UC-001](../D_Use_Case_Specifications/F08/UC-001_Admissions_Dashboard.md) | Role-scoped admissions reports. |

## 8. Open issues
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

No open issues are recorded for the agreed PA3 Vision scope.

## Appendix A. AI usage declaration or notes
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

AI assistance was used in drafting and editing this document.
