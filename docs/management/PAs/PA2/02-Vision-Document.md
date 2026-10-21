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

### 1 1 Purpose
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[Explain the purpose of this vision document, its audience, and the product it describes.]

### 1 2 References
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| ID | Source | Location | Relevance |
| --- | --- | --- | --- |
| REF01 | PA1 project proposal | [Path or URL] | Original key features |
| REF02 | PA1 existing app survey | [Path or URL and version] | Alternatives and competition |
| REF03 | [Source] | [Location] | [Use] |

## 2 Positioning
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

### 2 1 Problem Statement
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Element | Statement |
| --- | --- |
| The problem of | [Specific problem] |
| Affects | [Affected users or stakeholders] |
| The impact of which is | [Observed consequences with evidence where available] |
| A successful solution would be | [Desired outcome and success measure] |

### 2 2 Product Position Statement
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Element | Statement |
| --- | --- |
| For | [Target users or customers] |
| Who | [Need or opportunity] |
| The product name | [Name and product category] |
| That | [Main benefit or capability] |
| Unlike | [Main alternative or competitor] |
| Our product | [Meaningful differentiation supported by the team's findings] |

## 3 Stakeholder and User Descriptions
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

### 3 1 Stakeholder Summary
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| ID | Stakeholder | Description | Responsibilities or interests |
| --- | --- | --- | --- |
| ST01 | [Stakeholder] | [Description] | [Interest or responsibility] |

### 3 2 User Summary
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| ID | User type | Description | Main tasks | Related stakeholder |
| --- | --- | --- | --- | --- |
| U01 | [User type] | [Description] | [Tasks] | [ST ID] |

### 3 3 User Environment
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[Describe devices, platforms, connectivity, physical or organizational context, user skill levels, and existing systems that affect use. Identify estimates or unvalidated assumptions.]

### 3 4 Key Stakeholder and User Needs
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

| Need ID | Stakeholder or user | Need | Current difficulty | Priority | Evidence or validation plan |
| --- | --- | --- | --- | --- | --- |
| N01 | [ST or U ID] | [Need] | [Difficulty] | [Priority] | [Source or planned check] |

### 3 5 Alternatives and Competition
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

> Reference the PA1 existing app survey. If project understanding has changed, update that survey and identify the updated version here. Fill the table using verified observations.

PA1 survey reference and version: [Path or URL].
Changes since PA1: [Changes and reason, or no changes with explanation].

| Alternative | Relevant capabilities | Limitation for target users | Proposed difference | Evidence |
| --- | --- | --- | --- | --- |
| [Product or existing process] | [Observed capabilities] | [Observed limitation] | [Planned distinction] | [Survey section or source] |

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
Performed by: Lam Tuan Khanh | Reviewed by: [Different name] | Edited by: Lam Tuan Khanh

> Initial targets based on the agreed requirements and approved decisions. Record the actual test environment, dataset size, and results when each requirement is verified.

| ID | Category | Requirement and measurable target | Conditions or scope | Verification method | Basis or rationale |
| --- | --- | --- | --- | --- | --- |
| NFR01 | Accessibility | All core staff workflows shall conform to WCAG 2.1 Level AA. No critical or serious automated accessibility violations shall remain on verified pages. | Login, lead list/detail/edit, interaction and task workflows, reports, and AI draft review; desktop viewport 1280×720 or larger. | Run an automated accessibility scan on each named page. Supplement with keyboard-only navigation checks covering focus visibility, form labels, error messages, and dialogs. Record tool name, browser version, and all findings. | Staff must be able to complete core workflows accessibly. WCAG 2.1 AA is a recognized, testable conformance level. |
| NFR02 | Performance | Server response time for standard CRM reads and writes shall not exceed 2 seconds at the 95th percentile. Server response time for lead search and filtered list operations shall not exceed 3 seconds at the 95th percentile. | 10 concurrent authenticated users; 10,000 leads, 1,000 students, and representative interactions and tasks; network and AI provider latency excluded. Minimum 100 measured requests per operation. | Execute a repeatable load test covering login, lead list, lead search, lead detail, lead save, interaction and task save, and dashboard summary. Report p50, p95, and p99 response times, error rate, and environment details. | CRM workflows are interaction-heavy. These targets support responsive daily use and are verifiable with a repeatable workload against the agreed dataset. |
| NFR03 | Security and access control | All permission cases in the BE-01 permission table and acceptance checks shall pass. Cross-team and out-of-scope reads or writes shall return the denial code specified in BE-01. No role or ownership escalation shall succeed. Secrets, passwords, and session tokens shall not appear in application logs or client-visible error responses. | Admin, Manager, and Counselor roles; all API endpoints and corresponding UI flows; leads and related records, reports, imports, and AI draft context. | Execute role-based positive and negative API and UI checks covering identifier tampering, cross-team access, role and owner field tampering, and unauthorized AI context requests. Inspect logs and error responses for credential or secret leakage. Record results in a pass/fail matrix. | Directly reflects the deny-by-default permission model, explicit scope rules, and acceptance checks in BE-01. |
| NFR04 | Platform compatibility | The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080. | Staff web application only. Browser versions and viewport sizes shall be recorded at verification. Other browsers and mobile layouts are out of scope. | Execute the core workflow checklist in both supported browsers at both viewport sizes. Record browser versions, evidence screenshots or test logs, and any defects. | Assumption A01 constrains the required environment. Limiting the initial matrix to two browsers and two viewports keeps compatibility verification achievable. |
| NFR05 | Reliability and data integrity | In 100 consecutive successful create and update operations covering leads, interactions, tasks, and registrations, every acknowledged change shall be retrievable after a full page reload. A failed or replayed enrollment submission shall not create a duplicate registration or lead. A failed enrollment shall not leave a partial student record, registration, allocated seat, or stage update. | All persistent operational data; enrollment atomicity and import replay follow BE-01 DEC-05 and DEC-07. | Run the 100-operation persistence check. Separately exercise enrollment rollback, enrollment retry, import replay, and concurrent last-seat allocation. Compare record counts and seat totals before and after each scenario and confirm no partial or duplicate state remains. | Persistent storage is a product dependency. BE-01 requires atomic enrollment transactions and duplicate-safe retries for enrollment and import. |
| NFR06 | AI responsiveness and graceful degradation | AI email draft generation shall complete or return a timeout error within 20 seconds. When the provider is unavailable, times out, exceeds the usage quota, or returns an invalid response, the user shall receive a clear actionable error message. All non-AI CRM functions shall remain accessible and usable during an AI provider failure. | AI Email Draft Assistant only. The 20-second timeout and per-user hourly quota follow BE-01 DEC-12. AI provider latency is excluded from NFR02. | Simulate the following scenarios: successful generation, provider timeout, provider unavailable, invalid provider response, and quota exhaustion. Measure elapsed time and verify that the user receives an appropriate error and that lead, task, and interaction workflows remain usable. | Reflects the approved AI integration boundary in DEC-12 and ensures a provider failure does not disrupt core CRM operations. |
| NFR07 | Auditability | Every audited business event in scope shall produce a record containing the actor, action type, affected record identifier, and an offset-aware timestamp in Asia/Ho_Chi_Minh. Tested events include stage transitions, staff and permission changes, enrollment and registration cancellation, and author edits to interaction notes. The pass rate for all tested events shall be 100%. Audit records shall not be accessible to unauthorized roles. | Audit log and immutable history as defined by BE-01; all roles. | Perform each listed event type as an authorized user and inspect the resulting audit or history record for all required fields and correct actor. Attempt to read audit data as a Counselor or Manager where prohibited and verify denial. | Supports accountability for admissions decisions and aligns with the audit, history, and timezone requirements in BE-01. |

## Appendix A AI Usage Notes
Performed by: [Name] | Reviewed by: [Different name] | Edited by: [Name]

[Identify AI assisted sections, relevant entry IDs in 04-AI-Usage-Report.md, independent team work, revisions, validation, and evidence locations.]
