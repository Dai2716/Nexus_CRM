# Vision Document
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Field | Value |
| --- | --- |
| Project | Nexus_CRM |
| Group | Group 07 |
| Assignment | PA2 2026 |
| Version and date | [Version] / [Date] |

> Complete this initial vision using the team's current understanding. Revise it in PA3 after TA feedback. Replace instructions and placeholders before submission.

## 1 Introduction
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

### 1.1 Purpose

Performed by: [Tran Ngoc Truc Ly] | Reviewed by: [Different name] | Edited by: [Tran Ngoc Truc Ly]

This document presents the overall vision of **Nexus CRM**, a web application that helps educational organizations manage their admissions activities. It defines the problem to be solved, the stakeholders and target users, their main needs, the intended product features, and the quality requirements. The document is intended to give clients an overview of the product, help users assess how well it addresses their needs, and help the development team agree on a common direction. Within the scope of this course project, the five team members primarily use it to establish a shared understanding of the product and guide requirements analysis, design, development, and testing. It also helps the instructor and teaching assistants understand the team's direction, evaluate the project, and provide feedback for further improvement.

### 1 2 References
Performed by: [Tran Ngoc Truc Ly] | Reviewed by: [Different name] | Edited by: [Tran Ngoc Truc Ly]

| ID | Source | Location | Relevance |
| --- | --- | --- | --- |
| REF01 | Group 07 PA1 Project Proposal (2026) | Submitted PA1 Project Report, Section 1 (verify repository path before submission) | Original eight functional groups, user roles, and AI Email Draft Assistant. |
| REF02 | Group 07 PA1 Existing App Survey (2026 submitted version) | Submitted PA1 Project Report, Sections 2.1–2.4; see PA2 Vision Section 3.5 for disclosed wording clarifications (verify repository path) | Observed OnePageCRM and HubSpot screenshots, capabilities, and limitations. |
| REF03 | Nexus_CRM backend implementation plan and approved decision log | `BACKEND_VIBECODE_CONTRACT.md` v2.0 (2026-10-04), `BACKEND_WORKLOG.md`; see BE-12, BE-24, BE-31, BE-43 and G1–G9 | Backend feature rules and proposed delivery milestones. Its earlier access model is superseded by the current two-role decision: Manager and Counselor; the permission table and acceptance checks must be aligned with that decision. |

## 2 Positioning
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

### 2 1 Problem Statement
Performed by: [Tran Ngoc Truc Ly] | Reviewed by: [Different name] | Edited by: [Tran Ngoc Truc Ly]

| Element | Statement |
| --- | --- |
| The problem of | Prospective student information is stored across separate sources, making it difficult to consolidate, classify, and track. Lead assignment and consultation progress tracking are inconsistent, while many management tasks are performed manually, taking time and increasing the risk of overlooking leads. |
| Affects | Admissions managers, counselors, and educational organizations conducting admissions activities. |
| The impact of which is | Managers struggle to monitor lead progress, counselor workloads, and individual performance. Manual data consolidation and processing take time and may delay consultations or follow-ups, reducing enrollment opportunities and potentially affecting admissions revenue. |
| A successful solution would be | Centralized lead information that is easy to search and classify, clear assignment of counseling responsibilities, and consistent tracking of consultation progress and tasks. The solution would reduce manual work, help prevent overlooked leads, and provide data to evaluate and improve admissions performance. |

### 2 2 Product Position Statement
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Element | Statement |
| --- | --- |
| For | Educational organizations that need to manage admissions activities, with Managers and Counselors as the main users. |
| Who | Need to centralize prospective student information, assign and track counseling tasks, look up courses and class intakes, and monitor the process from lead intake to enrollment. |
| The product name | Nexus CRM is a web-based customer relationship management application designed to support admissions activities in educational organizations. |
| That | Helps teams collaborate using consistent data, clarify counseling responsibilities, and track admissions progress, thereby reducing manual work, minimizing overlooked leads, and supporting work performance evaluation. |
| Unlike | OnePageCRM and HubSpot CRM, which are general-purpose CRM solutions supporting customer management and sales processes across multiple industries. (**kiểm tra lại phần này kĩ nhé**) |
| Our product | Nexus CRM organizes its workflow around educational admissions, connecting prospective students with learning needs, courses and class intakes, placement-test schedules, and student and guardian records upon enrollment. Predefined admissions stages and an AI assistant that drafts emails using consultation context help staff handle their work within a single system and manage data centrally. |

## 3 Stakeholder and User Descriptions
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

### 3 1 Stakeholder Summary
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]


| ID | Stakeholder | Description | Responsibilities or interests |
| :--- | :--- | :--- | :--- |
| ST01 | Educational Institution / Board of Directors | The entity deploying Nexus CRM to support admissions management. | Interested in admissions efficiency, resource utilization, data consistency, and security; defines management goals and needs for the product. |
| ST02 | Admissions Manager | The person in charge of coordinating the counseling team and tracking admissions results. | Manages staff accounts and access permissions within the authorized scope, assigns leads, monitors progress and workload, manages course information, and evaluates counseling team performance. |
| ST03 | Counselor | Staff who directly contact, advise, and support prospective students during enrollment. | Requires accurate, easy-to-search customer and course information; logs interaction history, updates progress, tracks tasks, and assists with enrollment without redundant data entry. |
| ST04 | Prospective Customers and Students | Individuals being advised and registering for courses; their data is managed within the system. They do not log into Nexus CRM directly. | Interested in timely counseling, receiving accurate and relevant course details, ensuring comprehensive registration record-keeping, and personal data protection. |
| ST05 | Parents / Guardians | Contacts linked to the student profile for support during counseling and enrollment. They do not log into the system directly. | Interested in course details, schedules, tuition fees, and student enrollment; expects contact information to be accurately recorded and secured. |
| ST06 | Development Team | Five members executing the Nexus CRM project within the course scope. | Analyzes and aligns requirements, designs, builds, tests, and finalizes documentation; ensures the product matches the agreed scope and course timeline. |
| ST07 | Lecturers and Teaching Assistants | Instructors who guide, provide feedback, and evaluate the project. | *(No data provided)* |


### 3 2 User Summary
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]


| ID | User type | Description | Main tasks | Related stakeholder |
| :--- | :--- | :--- | :--- | :--- |
| U01 | Admissions Manager | Manages admissions operations and coordinates the counseling team's workload. | Manages staff accounts and access permissions within the authorized scope; manages the counseling team; assigns and updates lead owners; tracks counseling progress and team tasks; manages course information and class intakes; reviews reports and evaluates admissions performance. | ST02 |
| U02 | Counselor | Staff who directly advises and supports assigned prospective customers. | Receives and updates customer information; searches for suitable courses; logs interaction history; updates admissions progress; creates and tracks tasks to be performed; assists with enrollment; uses AI to draft emails, then reviews and sends them manually; views personal workload reports. | ST03 |

### 3 3 User Environment
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]


Nexus CRM is mainly used in the admissions office or counseling department of an educational organization. Managers and Counselors access the web application on desktop or laptop computers running Windows 10 or Windows 11, using Google Chrome or Microsoft Edge with a stable Internet connection.

During their work, Counselors use the system to look up lead and course information, record consultations, update admissions progress, and track follow-up tasks. Managers use the system to assign responsibilities, monitor work, and review admissions results. Multiple staff members can access the system simultaneously, with data access and actions restricted according to each user's role and assigned responsibilities.

Users are assumed to have basic computer skills, including using a web browser, completing forms, searching for information, and using email. Programming knowledge is not required. This assumption should be validated when the team collects feedback from representative users. The interface should provide clear labels and familiar admissions terminology to support daily work.

The system supports importing lead data from CSV or Excel files through the defined import feature. Nexus CRM does not send emails automatically.

### 3 4 Key Stakeholder and User Needs
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]


| Need ID | Stakeholder or user | Need | Current difficulty | Priority | Evidence or validation plan |
| --- | --- | --- | --- | --- | --- |
| N01 | Manager (U01), Counselor (U02) | Access admissions information and perform tasks within their authorized responsibilities while keeping personal and organizational data protected. | Shared or separately managed information makes it difficult to control who can view or modify records. | Required | Related feature: F01. Review the role and permission rules with the team and verify representative authorized and unauthorized access scenarios. |
| N02 | Manager (U01), Counselor (U02) | Clearly identify the counselor responsible for each lead and coordinate workloads and reassignment. | Unclear ownership can result in overlapping work, uneven workloads, or leads receiving no follow-up. | Required | Related feature: F02. Review assignment and reassignment scenarios with representative Managers and Counselors. |
| N03 | Manager (U01), Counselor (U02) | Maintain accurate, centralized lead information that is easy to enter, import, search, update, and classify without unnecessary duplication. | Scattered records and repeated manual entry make information difficult to retrieve and increase the risk of duplicate or inconsistent data. | Required | Related feature: F03. Use representative manual-entry and CSV/Excel import examples to validate required fields, search criteria, classification needs, and duplicate handling. |
| N04 | Manager (U01), Counselor (U02) | Understand each lead's current admissions stage, review progress history, and identify why an enrollment opportunity was lost. | Inconsistent status updates make it difficult to determine which leads need attention or understand unsuccessful admissions outcomes. | Required | Related feature: F04. Walk through representative admissions scenarios and review stage definitions, permitted transitions, and Lost Reason requirements. |
| N05 | Manager (U01), Counselor (U02) | Access accurate course and intake information to identify suitable options based on learning needs, level, tuition, schedule, and available capacity. | Course information stored separately from lead records requires repeated lookups and can lead to unsuitable or unavailable options being recommended. | Required | Related feature: F05. Review sample course-selection scenarios and confirm the information and filtering criteria needed during consultation. |
| N06 | Manager (U01), Counselor (U02) | Maintain consultation continuity and complete follow-up work on time using clear interaction histories, responsibilities, and deadlines. | Notes and tasks kept across separate tools can cause missed follow-ups and make it difficult to continue another counselor's work. | Required | Related feature: F06. Review sample lead histories and task scenarios, including reassignment, completed tasks, and overdue follow-ups. |
| N07 | Counselor (U02), prospective students and students (ST04), parents or guardians (ST05) | Complete enrollment with accurate student and guardian information while preserving relevant lead data and respecting intake capacity. | Re-entering information during enrollment can introduce errors, duplicate records, and inconsistencies between consultation and student records. | Required | Related feature: F07. Walk through lead-to-student conversion and enrollment scenarios, including existing students, duplicate registrations, and full intakes. |
| N08 | Educational organization / Leadership (ST01), Manager (U01), Counselor (U02) | Access reliable admissions results and workload information appropriate to their responsibilities. | Manually combining data from multiple sources makes reporting time-consuming and limits visibility into progress, conversion rates, and counselor outcomes. | Required | Related feature: F08. Review proposed indicators and report views with representative users, then compare sample report results with their underlying records. |
| N09 | Counselor (U02) | Prepare relevant consultation and follow-up emails efficiently while retaining control over their accuracy, wording, and sending. | Repeatedly writing similar emails and gathering lead and course details takes time and can produce inconsistent or inaccurate messages. | Required | Related feature: F09. Evaluate sample AI-generated drafts against the permitted lead and course context, and verify that Counselors can review, edit, and copy drafts for manual sending. |

### 3 5 Alternatives and Competition
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

The PA1 existing-application survey examined the web interfaces of **OnePageCRM** and **HubSpot CRM** as references for contact management, lead ownership, follow-up tasks, sales pipelines, activity history, and reporting. The findings below are based on the observations and screenshots recorded in the submitted PA1 report, rather than on an independent reassessment of the vendors' current products. Both applications offer useful general CRM patterns, while Nexus_CRM is designed specifically around education admissions, courses, student and guardian records, and the lead-to-enrollment workflow.

**PA1 survey reference and version:** REF02, the submitted Group 07 PA1 Existing App Survey (2026), Sections 2.1–2.4. The PA2 clarifications below supersede two wording errors in that submitted survey without altering the original PA1 submission.

**Changes since PA1:** OnePageCRM and HubSpot remain the two surveyed alternatives (REF02); no new competitor comparison is claimed. The current role decision retains **Manager and Counselor only**, with Managers responsible for staff-account creation, editing, deactivation, reactivation, and access-permission management within their authorized scope. This decision supersedes the earlier access model in REF03; the backend permission rules require corresponding alignment. Other refinements documented in REF03 include placement-test/trial-class scheduling as G6 and CSV/Excel bulk import for leads. The six predefined admissions stages are **New, Contacted, Consulting, Trial, Enrolled, and Lost**, with permitted transitions and a required Lost Reason; Managers can oversee pipeline activity but cannot add or redefine stages through the application. The four supported AI draft purposes are refined to consultation, follow-up, appointment confirmation, and trial reminder, while manual sending remains unchanged. This Vision corrects the abbreviated five-stage UI-pattern list in PA1 Section 2.4, which conflicts with its own six-stage Comparison Summary, and does not rely on the incomplete wording of the OnePageCRM Screenshot 7 description in PA1 Section 2.2. These are disclosed PA2 clarifications to the submitted survey, not an assertion that the submitted PA1 file was retroactively edited.

| Alternative | Relevant capabilities observed in PA1 | Limitation or adaptation needed for our target users | Proposed Nexus_CRM distinction | Evidence |
| --- | --- | --- | --- | --- |
| **OnePageCRM** | Contact profiles, Action Stream and Next Action, logged activities, sales pipeline, catalog items, dashboards, and weekly reports. | The observed screens use general sales contacts, deals, and items; these concepts need adaptation to educational counseling, class intakes, and student enrollment. The survey does not establish that the product lacks education-specific features. | Provide lead records tied to learning needs and courses, counselor-specific follow-up tasks, a predefined six-stage admissions pipeline, placement/trial records, and student–guardian enrollment history. | REF02, Section 2.2, especially screenshots 3–9 and the Strengths / Limitations paragraphs. |
| **HubSpot CRM** | Contact ownership and filters, staff/team settings, task views, configurable pipelines, audit logs, dashboards, and reports. | The observed sales-oriented records and flexible configuration require adaptation to admissions terminology and relationships; setup or empty-state screenshots do not demonstrate completed integrations. | Provide a focused admissions workflow with course and intake information, assigned counselors, required Lost Reasons, appointment outcomes, and education-specific enrollment reporting rather than a general sales process. | REF02, Section 2.3, especially screenshots 2, 4–9 and the Strengths / Limitations paragraphs. |

The team intends to adapt clear record layouts, owner and status filters, visible follow-up deadlines, chronological activity histories, and understandable empty states from the surveyed interfaces. **Nexus_CRM is positioned as a focused educational admissions CRM, not as a product proven superior to either alternative.** Its AI Email Draft Assistant prepares drafts using authorized CRM context, but counselors must review and manually send the resulting emails; automatic email sending is outside the agreed scope.


## 4 Product Overview
Performed by: Phan Le Thanh Nhan | Reviewed by: Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

### 4 1 Product Perspective
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

Nexus_CRM is a web-based Customer Relationship Management (CRM) system intended to support educational admissions activities. It provides a centralized application for Managers and Counselors to manage prospective students (leads), track their progress through the admissions pipeline, maintain interaction histories, manage follow-up tasks, and access admissions-related information and reports.

The system supports the existing admissions workflow; it is not intended to replace every process or system used by an educational institution. Managers are responsible for managing staff accounts and permissions, while Counselors use the system to manage assigned leads and related activities. The AI Email Draft Assistant can use lead, course, and interaction information to prepare contextual email drafts. A user must review and edit a draft as needed and send the email manually; the system is not intended to send AI-generated emails automatically.

Nexus_CRM is planned as a web application with persistent data storage. If the team chooses to use an external AI API, the AI Email Draft Assistant will communicate with that service to generate drafts. The specific hosting environment, database technology, and AI provider remain subject to the team's technical decisions and should be confirmed before the design is finalized.

### 4 2 Assumptions and Dependencies
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| ID | Type | Description | Validation or dependency owner | Impact |
| --- | --- | --- | --- | --- |
| A01 | Assumption | Managers and Counselors can access the application using a supported web browser and an available network connection. | Validate during requirements review and application testing; project team. | If false, users may be unable to access the system reliably, and the supported environment may need to be revised. |
| A02 | Assumption | Managers will create or manage staff accounts, and users will access functions according to their assigned roles and permissions. | Confirm with the team and validate against the agreed requirements; project team. | If false, account-management and access-control requirements may need to be changed. |
| A03 | Assumption | The team can obtain access to an appropriate AI service if an external API is selected for the AI Email Draft Assistant. | Confirm the selected approach, API access, usage limits, and terms; BE1/technical team. | If false, the team may need to select another service, use a mock service for the demo, or revise the AI feature's scope. |
| A04 | Assumption | The features and requirements agreed upon by the team will serve as the initial development baseline and may be refined after feedback. | Review the PA1 proposal and confirm the baseline with the team; project leader. | If false, inconsistent requirements may cause rework, schedule delays, or scope changes. |
| D01 | Dependency | A compatible web browser and a running application hosting environment are required to access and use Nexus_CRM. | Application/deployment team; hosting details to be confirmed. | If unavailable, users will not be able to access the application. |
| D02 | Dependency | A database or other agreed persistent-storage solution is required to retain leads, courses, interactions, tasks, student records, and enrollment information. | Backend team; database technology to be confirmed. | If unavailable, the application may not be able to persist or retrieve operational data. |
| D03 | Dependency | If an external AI API is used, the AI Email Draft Assistant depends on that provider's availability, valid credentials, usage limits, and API requirements. | Backend/AI integration owner; provider to be selected. | If unavailable or over its usage limit, AI draft generation may fail; other CRM functions should remain usable where feasible. |

## 5 Product Features
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

### 5 1 Feature Summary
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

The submitted PA1 proposal (REF01) defines **eight functional groups** and describes the **AI Email Draft Assistant** separately. This Vision retains the eight original functional-group headings as F01–F08 and uses F09 for the AI feature. The backend plan (REF03) groups the same scope differently: teams sit under G1, assignment under G3, and placement-test and trial-class scheduling forms a separate group (G6). This Vision keeps PA1's eight functional-group headings and covers G6 through F04, F06, and F07. The current role model contains only Manager and Counselor, with staff-account management assigned to Managers within their authorized scope. The other PA2 refinements include CSV/Excel lead import, a fixed six-stage pipeline, and the four backend-supported email draft purposes.

| Feature ID | Feature | Benefiting roles | User need addressed | Priority | Indicative backend delivery (REF03) | Change from PA1 |
| --- | --- | --- | --- | --- | --- | --- |
| F01 | Authentication & Account Management | Manager, Counselor | Secure sign-in, staff lifecycle, and scoped access | Required | PA3: G1 foundation | **Updated:** only Manager and Counselor; Managers manage staff accounts and access permissions within their authorized scope. |
| F02 | Team & Assignment Management | Manager, Counselor | Clear lead ownership, team coordination, and workloads | Required | PA3: G1 teams; G3 assignment by PA5 | **Refined:** team operations and counselor assignment follow the two-role model with scoped record access. |
| F03 | Lead Management | Manager, Counselor | Centralized lead data, efficient entry and retrieval, duplicate prevention | Required | By PA5: G3 | **Extended:** standardized manual entry plus validated CSV/Excel bulk import. |
| F04 | Admission Pipeline Management | Manager, Counselor | Visible admissions progress, controlled transitions, trial outcomes | Required | PA4: G4 stages; G6 by PA5 | **Refined:** six fixed stages including Trial, G6 appointments, required Lost Reason; **Managers cannot add or redefine stages** (unlike PA1 Section 1.3.4). |
| F05 | Course Management | Manager, Counselor | Accurate options, intakes, seat availability, and suitable courses | Required | PA4: G2 | **Refined:** explicit intakes, capacity, and rule-based course suggestions. |
| F06 | Activity & Task Management | Manager, Counselor | Interaction continuity, punctual follow-ups, appointment visibility | Required | By PA5: G6–G7 | **Refined:** placement/trial schedules and outcomes appear in relevant lead context. |
| F07 | Student & Enrollment Management | Manager, Counselor | Reliable lead conversion, guardian links, and registration history | Required | By PA5: G5–G6 | **Refined:** enrollment validation, intake capacity, and placement/trial context. |
| F08 | Admissions Dashboard & Reporting | Manager, Counselor | Role-appropriate admissions KPIs and personal/team oversight | Required | By PA5: G8 | **Retained and scoped:** organization, team, and personal reporting according to permissions. |
| F09 | AI Email Draft Assistant | Counselor | Contextual email preparation with human oversight | Required | By PA5: G9 | **Refined:** purposes align with consultation, follow-up, appointment confirmation, and trial reminder (rather than every example in PA1 Section 1.4); appointment-schedule context is added; edit/copy/manual send are retained. |

All nine features are within the **agreed PA5 demonstration scope**, so their Priority is listed as *Required* rather than as an unsupported internal ranking. The delivery column reflects the **proposed** G1 (PA3), G2/G4 (PA4), and full G1–G9 (PA5) milestones in REF03, not verified Jira dates. Managers and Counselors correspond to U01 and U02 in Section 3.2; features F01–F09 address needs N01–N09 respectively in Section 3.4.

**Traceability to the backend feature groups**

| Backend group | Vision feature coverage | Scope boundary |
| --- | --- | --- |
| G1 — Auth, staff, teams, roles, audit | F01, F02 | Manager/Counselor permissions; no public staff registration. |
| G2 — Courses and intakes | F05 | Rule-based suggestions, not predictive AI recommendations. |
| G3 — Leads, import, assignment | F02, F03, F07 | Standardized form and approved CSV/Excel import; duplicate controls. |
| G4 — Pipeline and history | F04, F07 | Six stages, controlled transitions, Lost Reason, enrollment conditions. |
| G5 — Students, guardians, enrollments | F07 | No student/guardian login; enrollment respects available capacity. |
| G6 — Placement and trial scheduling | F04, F06, F07 | Schedule/reschedule/cancel appointments and record results; a completed trial is not automatic enrollment. |
| G7 — Interactions, timeline, tasks | F06 | Calls, consultations, notes, deadlines, priorities, completed and overdue tasks. |
| G8 — Dashboard and reports | F08 | Organization/team/personal views limited by permissions. |
| G9 — AI email drafts | F09 | Subject/body generation and human review; no automatic email sending. |

### 5 2 F01 Authentication & Account Management
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

Authentication and Account Management allows staff to sign in, sign out, and update permitted personal profile fields. The system has two roles, **Manager and Counselor**, and enforces access based on role, team, and record ownership. **Managers** can create, edit, deactivate, or reactivate staff accounts and manage access permissions within their authorized scope, while Counselors cannot perform these staff-account management operations. Managers coordinate counseling work within their authorized teams, while Counselors handle leads and tasks assigned to them. These controls protect admissions data, preserve traceability of important account changes, and exclude public self-registration or student/guardian login.

### 5 3 F02 Team & Assignment Management
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

Team and Assignment Management lets authorized staff organize counseling teams and identify the counselors responsible for prospective-student leads. Managers can organize teams, review workloads, and assign or reassign leads to eligible counselors within their authorized scope. Counselors can view and work with the leads assigned to them, subject to record-level access restrictions. This feature helps distribute counseling work clearly, supports accountability when ownership changes, and reduces the risk of uncontacted leads.

### 5 4 F03 Lead Management
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

Lead Management allows authorized staff to create prospective-student records from a standardized form containing contact details, lead source, learning needs, proficiency information, and courses of interest. In addition to manual entry, the system supports approved **CSV and Excel bulk imports**, with validation and duplicate checks that flag potentially repeated records for verification by authorized users before creation or reuse. Authorized users can view, edit, search, filter, and classify leads within their permitted data scope. Lead information remains linked to its assigned counselor and subsequent admissions activities so staff can follow up without repeatedly entering the same details. Centralizing these records improves information retrieval and gives managers and counselors a consistent starting point for admissions work.

### 5 5 F04 Admission Pipeline Management
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

Admission Pipeline Management organizes leads into six **predefined stages**: **New, Contacted, Consulting, Trial, Enrolled, and Lost**. Authorized staff can request transitions permitted by the approved rules, review stage histories, and must record a Lost Reason when closing a lead as Lost. Stages are fixed: Managers can oversee the pipeline and authorized transitions but **cannot add or redefine pipeline stages** (REF03, BE-24). Where relevant, authorized staff can schedule, reschedule, or cancel placement-test and trial-class appointments and record results as part of the admissions journey. A completed trial does not automatically enroll a lead; the approved registration and capacity requirements must be met before the Enrolled outcome.

### 5 6 F05 Course Management
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

Course Management allows authorized managers to maintain course information such as learning level, duration, tuition, and enrollment availability. The system also organizes class intakes with relevant starting dates, schedules, and seat capacities so that course options can be checked before registration. Counselors can search and filter available courses by learning needs, level, schedule, starting period, and other supported criteria when advising prospective students. Where sufficient information is available, **rule-based course suggestions** can help staff identify suitable options without using an AI prediction model. This feature improves the accuracy and consistency of course consultation and reduces the risk of recommending unsuitable or unavailable classes.

### 5 7 F06 Activity & Task Management
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

Activity and Task Management lets counselors record calls, consultation notes, and other interactions associated with each lead. A chronological lead timeline helps authorized users review communication history together with relevant stage changes and placement or trial appointment outcomes. Users can create and update follow-up tasks with assigned owners, priorities, deadlines, and completion status, and identify tasks that have become overdue. Managers can monitor follow-up progress within their teams, while counselors focus on tasks and leads they are authorized to handle. These functions reduce missed follow-ups and help staff continue consultations with the necessary context.

### 5 8 F07 Student & Enrollment Management
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

Student and Enrollment Management supports the conversion of an eligible lead into a student record when the approved enrollment requirements are met. The system preserves relevant information collected during counseling and allows authorized users to manage student profiles and associated guardian or contact details. Staff can register a student for an appropriate course intake and review enrollment history, subject to available seat capacity and applicable permissions. Enrollment processing must avoid duplicate registrations and incomplete records when an operation fails; placement/trial results remain contextual information rather than enrollment triggers, and **enrollment is not a payment transaction** (REF03). This feature supports accurate student records and a consistent transition from prospective lead to enrolled learner.

### 5 9 F08 Admissions Dashboard & Reporting
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

Admissions Dashboard and Reporting provides summarized information about lead volume, admissions stages, follow-up work, conversion rates, and enrollments by course or intake. It can also present Lost Reasons and counselor outcomes to help staff understand where admissions opportunities are progressing or being lost. Managers can monitor admissions results within their authorized management scope, while Counselors can view statistics related to their own assigned work. Reporting information is filtered by the user's permissions and supported time periods rather than exposing other teams' records. These insights help educational organizations evaluate progress, coordinate staff effort, and make informed operational decisions without treating conversion metrics as AI predictions.

### 5 10 F09 AI Email Draft Assistant
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

The AI Email Draft Assistant allows an authorized Counselor to select an email purpose—**consultation, follow-up, appointment confirmation, or trial reminder**—together with a language and tone (REF03, BE-43). The system retrieves only permitted lead details, course/intake information, relevant **appointment schedules**, and recent consultation context to request an email **subject and body** from an AI service. The Counselor can review, edit, regenerate, and copy the draft into their own email client. The application does **not** send emails automatically; the Counselor checks the draft and sends it manually. This feature reduces repetitive writing while preserving human control, and an AI service failure must not block core CRM functions.

### 5 11 Important User Workflows
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

#### 5 11 1 Workflow A — Lead Intake, Consultation, Trial, and Enrollment
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

**Primary users:** Manager and authorized Counselor.  
**Goal:** Handle a prospective student's journey from lead intake to a valid enrollment or a documented alternative outcome.  
**Related features:** F02, F03, F04, F05, F06, F07. **Backend groups:** G2–G7 (REF03).

```mermaid
flowchart TD
    A[Authorized staff enters a lead or imports a CSV/Excel file] --> B[Validate data and check duplicates]
    B --> C{Data accepted without unresolved duplicates?}
    C -->|No| D[Authorized user verifies suspected duplicates or corrects invalid data]
    D --> A
    C -->|Yes| E[Create or confirm lead record]
    E --> F[Manager confirms or assigns the responsible counselor]
    F --> G[Counselor contacts lead and records consultation]
    G --> H[Update pipeline through allowed stage transitions]
    H --> I{Placement test or trial needed?}
    I -->|Yes| J[Schedule appointment and record result]
    J --> K[Continue counseling and follow-up]
    I -->|No| K
    K --> L{Lead proceeds to enrollment?}
    L -->|No| M{Continue follow-up or close as Lost?}
    M -->|Follow up| G
    M -->|Lost| N[Record Lost Reason and permitted stage transition]
    L -->|Yes| O[Check eligible intake, capacity, and enrollment rules]
    O --> P{Validation succeeds?}
    P -->|No| Q[Explain issue and keep enrollment data consistent]
    Q --> K
    P -->|Yes| R[Save enrollment successfully with a new or existing student record]
    R --> S[Record Enrolled outcome and enrollment history]
```

The workflow is a representative user journey, **not** a complete stage-transition matrix: each stage change follows the approved transition rules in REF03 (BE-24). The placement/trial branch is included when appropriate; completing an appointment never by itself changes a lead to Enrolled. Failed or repeated enrollment requests must not create duplicate student registrations, consume unavailable seats, or leave partial records.

#### 5 11 2 Workflow B — AI-assisted Email Drafting with Human Review
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

**Primary user:** Counselor.  
**Goal:** Prepare a context-aware admissions email draft while keeping the decision to send with the counselor.  
**Related features:** F03, F04, F05, F06, F09. **Backend groups:** G2, G3, G4, G6, G7, G9 (REF03; BE-43 depends on BE-31 for appointment schedules).

```mermaid
flowchart TD
    A[Counselor opens an authorized lead] --> B[Select email purpose, language, and tone]
    B --> C[System selects permitted lead, course, appointment schedule, and consultation context]
    C --> D[Request AI draft with subject and body]
    D --> E{Draft successfully generated?}
    E -->|No| F[Show timeout, quota, or provider error]
    F --> G[Counselor may retry later or continue other CRM work]
    E -->|Yes| H[Counselor reviews generated text]
    H --> I{Draft accurate and appropriate?}
    I -->|No| J{Edit manually or regenerate?}
    J -->|Edit manually| M[Counselor edits draft text]
    M --> H
    J -->|Regenerate| B
    I -->|Yes| K[Copy approved email draft]
    K --> L[Counselor sends manually using external email account]
```

The four draft purposes supported in the backend implementation plan (REF03, BE-43) are **consultation, follow-up, appointment confirmation, and trial reminder**. The server uses only the necessary lead, course, and appointment-schedule data the requesting counselor is authorized to access, and provider errors do not imply successful draft creation. Sending remains a manual action in the counselor's own email client; automatic delivery, enrollment prediction, and additional email-service integration are not part of this feature.

## 6 Non Functional Requirements
Performed by: Lam Tuan Khanh | Reviewed by: [Different name] | Edited by: Lam Tuan Khanh

> Initial targets based on the agreed requirements and approved decisions. Record the actual test environment, dataset size, and results when each requirement is verified.

| ID | Category | Requirement and measurable target | Conditions or scope | Verification method | Basis or rationale |
| --- | --- | --- | --- | --- | --- |
| NFR01 | Accessibility | All core staff workflows shall conform to WCAG 2.1 Level AA. No critical or serious automated accessibility violations shall remain on verified pages. | Login, lead list/detail/edit, interaction and task workflows, reports, and AI draft review; desktop viewport 1280×720 or larger. | Run an automated accessibility scan on each named page. Supplement with keyboard-only navigation checks covering focus visibility, form labels, error messages, and dialogs. Record tool name, browser version, and all findings. | Staff must be able to complete core workflows accessibly. WCAG 2.1 AA is a recognized, testable conformance level. |
| NFR02 | Performance | Server response time for standard CRM reads and writes shall not exceed 2 seconds at the 95th percentile. Server response time for lead search and filtered list operations shall not exceed 3 seconds at the 95th percentile. | 10 concurrent authenticated users; 10,000 leads, 1,000 students, and representative interactions and tasks; network and AI provider latency excluded. Minimum 100 measured requests per operation. | Execute a repeatable load test covering login, lead list, lead search, lead detail, lead save, interaction and task save, and dashboard summary. Report p50, p95, and p99 response times, error rate, and environment details. | CRM workflows are interaction-heavy. These targets support responsive daily use and are verifiable with a repeatable workload against the agreed dataset. |
| NFR03 | Security and access control | All permission cases in the BE-01 permission table and acceptance checks, revised to reflect the Manager/Counselor model, shall pass. Cross-team and out-of-scope reads or writes shall return the denial code specified in BE-01. No role or ownership escalation shall succeed. Secrets, passwords, and session tokens shall not appear in application logs or client-visible error responses. | Manager and Counselor roles; all API endpoints and corresponding UI flows; leads and related records, reports, imports, and AI draft context. | Execute role-based positive and negative API and UI checks covering identifier tampering, cross-team access, role and owner field tampering, and unauthorized AI context requests. Inspect logs and error responses for credential or secret leakage. Record results in a pass/fail matrix. | Uses the deny-by-default permission model and explicit scope checks in BE-01; the permission table must be aligned with the current two-role decision before verification. |
| NFR04 | Platform compatibility | The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080. | Staff web application only. Browser versions and viewport sizes shall be recorded at verification. Other browsers and mobile layouts are out of scope. | Execute the core workflow checklist in both supported browsers at both viewport sizes. Record browser versions, evidence screenshots or test logs, and any defects. | Assumption A01 constrains the required environment. Limiting the initial matrix to two browsers and two viewports keeps compatibility verification achievable. |
| NFR05 | Reliability and data integrity | In 100 consecutive successful create and update operations covering leads, interactions, tasks, and registrations, every acknowledged change shall be retrievable after a full page reload. A failed or replayed enrollment submission shall not create a duplicate registration or lead. A failed enrollment shall not leave a partial student record, registration, allocated seat, or stage update. | All persistent operational data; enrollment atomicity and import replay follow BE-01 DEC-05 and DEC-07. | Run the 100-operation persistence check. Separately exercise enrollment rollback, enrollment retry, import replay, and concurrent last-seat allocation. Compare record counts and seat totals before and after each scenario and confirm no partial or duplicate state remains. | Persistent storage is a product dependency. BE-01 requires atomic enrollment transactions and duplicate-safe retries for enrollment and import. |
| NFR06 | AI responsiveness and graceful degradation | AI email draft generation shall complete or return a timeout error within 20 seconds. When the provider is unavailable, times out, exceeds the usage quota, or returns an invalid response, the user shall receive a clear actionable error message. All non-AI CRM functions shall remain accessible and usable during an AI provider failure. | AI Email Draft Assistant only. The 20-second timeout and per-user hourly quota follow BE-01 DEC-12. AI provider latency is excluded from NFR02. | Simulate the following scenarios: successful generation, provider timeout, provider unavailable, invalid provider response, and quota exhaustion. Measure elapsed time and verify that the user receives an appropriate error and that lead, task, and interaction workflows remain usable. | Reflects the approved AI integration boundary in DEC-12 and ensures a provider failure does not disrupt core CRM operations. |
| NFR07 | Auditability | Every audited business event in scope shall produce a record containing the actor, action type, affected record identifier, and an offset-aware timestamp in Asia/Ho_Chi_Minh. Tested events include stage transitions, staff and permission changes, enrollment and registration cancellation, and author edits to interaction notes. The pass rate for all tested events shall be 100%. Audit records shall not be accessible to unauthorized roles. | Audit log and immutable history as defined by BE-01; all roles. | Perform each listed event type as an authorized user and inspect the resulting audit or history record for all required fields and correct actor. Attempt to read audit data as a Counselor or Manager where prohibited and verify denial. | Supports accountability for admissions decisions and aligns with the audit, history, and timezone requirements in BE-01. |

## Appendix A AI Usage Notes
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[Identify AI assisted sections, relevant entry IDs in 04-AI-Usage-Report.md, independent team work, revisions, validation, and evidence locations.]


## Appendix B Pending Permission Decisions — Internal Review
Performed by: Nguyen Quang Huy | Reviewed by: [Complete after actual peer review] | Edited by: Nguyen Quang Huy

The two-role model and Manager responsibility for staff-account management are confirmed. The following details still require team agreement; the feature descriptions do not grant these permissions implicitly. Resolve these items and update the backend permission table and relevant verification cases before final submission.

| Item | Decision needed | Current treatment in this Vision |
| --- | --- | --- |
| Manager account creation | Can a Manager create another Manager or change an account to the Manager role? | Account management remains limited to the authorized scope; no unrestricted role-granting permission is assumed. |
| Manager data scope | Does a Manager oversee the entire organization or only assigned teams? | Team, assignment, and report access are described by authorized management scope; organization-wide access is not granted automatically. |
| Initial Manager | How is the first Manager account provisioned? | No public registration; provisioning during system setup is a proposal to confirm in deployment instructions. |
| Suspected duplicates outside a Counselor's scope | Which authorized person verifies and resolves such cases? | Duplicate handling requires authorized review and does not grant access to another user's lead records. |

The fixed six-stage pipeline, import, appointments, enrollment safeguards, and four AI draft purposes are retained from the supplied Vision Document. No independent revalidation of REF03 or the original competitor survey was performed during this role-consistency edit.
