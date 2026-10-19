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
