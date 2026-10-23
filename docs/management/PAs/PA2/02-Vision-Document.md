# Vision Document
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Field | Value |
| --- | --- |
| Project | [Project name] |
| Group | [Group ID] |
| Assignment | PA2 2026 |
| Version and date | [Version] / [Date] |

> Complete this initial vision using the team's current understanding. Revise it in PA3 after TA feedback. Replace instructions and placeholders before submission.

## 1 Introduction
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

### 1.1 Purpose

Performed by: [Tran Ngoc Truc Ly] | Reviewed by: [Different name] | Edited by: [Tran Ngoc Truc Ly]

This document presents the overall vision of **Nexus CRM**, a web application that helps educational organizations manage their admissions activities. It defines the problem to be solved, the stakeholders and target users, their main needs, the intended product features, and the quality requirements. The document is intended to give clients an overview of the product, help users assess how well it addresses their needs, and help the development team agree on a common direction. Within the scope of this course project, the five team members primarily use it to establish a shared understanding of the product and guide requirements analysis, design, development, and testing. It also helps the instructor and teaching assistants understand the team's direction, evaluate the project, and provide feedback for further improvement.

### 1.2 References

Performed by: [Tran Ngoc Truc Ly] | Reviewed by: [Different name] | Edited by: [Tran Ngoc Truc Ly]

| ID | Source | Location | Relevance |
|---|---|---|---|
| REF01 | PA1 Project Proposal | [PA1 Report – Section 1](../PA1/PA1_report.md) | Defines the original project objectives, target users, scope, and proposed features of Nexus CRM. |
| REF02 | PA1 Existing App Survey | [PA1 Report – Section 2](../PA1/PA1_report.md) | Provides the survey results of OnePageCRM and HubSpot CRM, including their features, strengths, limitations, and differences relevant to Nexus CRM. |
| REF03 | OnePageCRM Official Website | [OnePageCRM Features](https://www.onepagecrm.com/features/) | Provides information about contact management, follow-up activities, task management, and sales pipelines. |
| REF04 | HubSpot CRM Official Website | [HubSpot CRM](https://www.hubspot.com/products/crm) | Provides information about contact management, task assignment, sales pipelines, and CRM reporting capabilities. |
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
| ST02 | Admissions Manager | The person in charge of coordinating the counseling team and tracking admissions results. | Assigns leads, monitors progress and workload, manages course information, and evaluates counseling team performance. |
| ST03 | Counselor | Staff who directly contact, advise, and support prospective students during enrollment. | Requires accurate, easy-to-search customer and course information; logs interaction history, updates progress, tracks tasks, and assists with enrollment without redundant data entry. |
| ST04 | Prospective Customers and Students | Individuals being advised and registering for courses; their data is managed within the system. They do not log into Nexus CRM directly. | Interested in timely counseling, receiving accurate and relevant course details, ensuring comprehensive registration record-keeping, and personal data protection. |
| ST05 | Parents / Guardians | Contacts linked to the student profile for support during counseling and enrollment. They do not log into the system directly. | Interested in course details, schedules, tuition fees, and student enrollment; expects contact information to be accurately recorded and secured. |
| ST06 | Development Team | Five members executing the Nexus CRM project within the course scope. | Analyzes and aligns requirements, designs, builds, tests, and finalizes documentation; ensures the product matches the agreed scope and course timeline. |
| ST07 | Lecturers and Teaching Assistants | Instructors who guide, provide feedback, and evaluate the project. | *(No data provided)* |


### 3 2 User Summary
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]


| ID | User type | Description | Main tasks | Related stakeholder |
| :--- | :--- | :--- | :--- | :--- |
| U01 | Admissions Manager | Manages admissions operations and coordinates the counseling team's workload. | Manages the counseling team; assigns and updates lead owners; tracks counseling progress and team tasks; manages course information and class intakes; reviews reports and evaluates admissions performance. | ST02 |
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
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

> Reference the PA1 existing app survey. If project understanding has changed, update that survey and identify the updated version here. Fill the table using verified observations.

PA1 survey reference and version: [Path or URL].
Changes since PA1: [Changes and reason, or no changes with explanation].

| Alternative | Relevant capabilities | Limitation for target users | Proposed difference | Evidence |
| --- | --- | --- | --- | --- |
| [Product or existing process] | [Observed capabilities] | [Observed limitation] | [Planned distinction] | [Survey section or source] |

## 4 Product Overview
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

### 4 1 Product Perspective
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[Explain the system boundary, main user interactions, external systems, and how the product fits into existing work. Identify whether it is standalone or part of a larger system.]

### 4 2 Assumptions and Dependencies
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| ID | Type | Description | Validation or dependency owner | Impact |
| --- | --- | --- | --- | --- |
| A01 | Assumption | [Assumption] | [Check and owner] | [Impact if false] |
| D01 | Dependency | [External service, system, or resource] | [Owner or provider] | [Impact if unavailable] |

## 5 Product Features
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

### 5 1 Feature Summary
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Feature ID | Feature | Benefiting users | Related needs | Priority | Change from PA1 |
| --- | --- | --- | --- | --- | --- |
| F01 | [Feature name] | [U IDs] | [N IDs] | [Priority] | [Retained, refined, added, or removed with reason] |
| F02 | [Feature name] | [U IDs] | [N IDs] | [Priority] | [Change and reason] |

### 5 2 F01 Feature Name
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[Write one paragraph of 3 to 5 sentences in the team's own words. Explain what the feature does, why it is needed, and who benefits. Add scope or a meaningful rule where helpful.]

### 5 3 F02 Feature Name
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[Write one paragraph of 3 to 5 sentences describing this feature, its purpose, and the users who benefit. Duplicate this subsection for every additional feature and keep IDs consistent.]

### 5 4 Important User Workflows
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

> Include 1 or 2 representative Mermaid workflow diagrams. The diagram below is a syntax scaffold only. Replace its nodes, decisions, and paths with the application's actual workflow; add a second diagram if needed.

Workflow name: [Name].
User and goal: [User type and goal].
Related features: [Feature IDs].

```mermaid
flowchart TD
    A[User starts the workflow] --> B[User performs the main action]
    B --> C{Required condition satisfied}
    C -->|Yes| D[System completes the action]
    C -->|No| E[System explains the issue]
    E --> B
    D --> F[User receives the result]
```

[Explain the workflow briefly, including any important alternative path.]

## 6 Non Functional Requirements
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

> Cover applicable standards, performance, security, platform requirements, and other relevant quality attributes. Use measurable targets where possible. Values below must be chosen and justified by the team, then linked to a verification method.

| ID | Category | Requirement and measurable target | Conditions or scope | Verification method | Basis or rationale |
| --- | --- | --- | --- | --- | --- |
| NFR01 | Standards | [Applicable standard and conformance target, or justified not applicable] | [Scope] | [Inspection or test] | [Source] |
| NFR02 | Performance | [Operation and response time target] | [Load, data size, environment, percentile] | [Measurement procedure] | [Rationale] |
| NFR03 | Security | [Specific access, data protection, or other security requirement] | [Affected resources and roles] | [Test or review] | [Rationale] |
| NFR04 | Platform | [Supported platforms and versions] | [Environment] | [Compatibility test] | [Rationale] |
| NFR05 | [Other quality attribute] | [Measurable requirement] | [Conditions] | [Method] | [Rationale] |

## Appendix A AI Usage Notes
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[Identify AI assisted sections, relevant entry IDs in 04-AI-Usage-Report.md, independent team work, revisions, validation, and evidence locations.]
