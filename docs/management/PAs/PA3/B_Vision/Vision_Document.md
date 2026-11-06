# Vision Document
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

## Document control
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Field | Value |
|---|---|
| Product / project | [name] |
| Group | [group ID and name] |
| Version / date | [version] / [date] |
| Status | [draft / reviewed / approved] |

## 1. Introduction
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

### 1.1 Purpose
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[Explain the purpose of this vision document and what it covers.]

### 1.2 Product scope
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[Describe the product boundary, intended value, and major exclusions.]

### 1.3 References
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Reference | Version / date | Used for |
|---|---|---|
| [source] | [version/date] | [purpose] |

## 2. Positioning
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

### 2.1 Problem statement
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Prompt | Team's evidence-based answer |
|---|---|
| The problem of... | [problem] |
| Affects... | [stakeholders / users] |
| The impact of which is... | [impact] |
| A successful solution would... | [measurable or observable outcome] |

### 2.2 Product position statement
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

For [target users] who [need], [product] is a [product category] that [key benefit]. Unlike [alternatives], it [distinctive value].

## 3. Stakeholder and user descriptions
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

### 3.1 Stakeholder summary
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Stakeholder | Description / interest | Responsibilities or influence |
|---|---|---|
| [type/name] | [description] | [interest, decisions, or responsibilities] |

### 3.2 User summary
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| User / actor | Description | Goals and responsibilities | Represented stakeholder |
|---|---|---|---|
| [type] | [description] | [goals] | [stakeholder or N/A] |

### 3.3 User environments
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| User / actor | Devices, OS, and access context | Usage conditions / constraints | Other systems or integrations |
|---|---|---|---|
| [type] | [details] | [connectivity, location, accessibility, usage frequency, etc.] | [systems] |

### 3.4 Key stakeholder and user needs
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Need ID | User / stakeholder | Need | Priority | Evidence / source |
|---|---|---|---|---|
| N-01 | [type] | [need] | [High / Medium / Low] | [interview, feedback, source] |

### 3.5 Alternatives and competitors
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Alternative / competitor | Relevant capability | Strengths | Limitations / opportunity | Evidence / link |
|---|---|---|---|---|
| [name] | [capability] | [observed strengths] | [observed gap] | [source] |

## 4. Product overview
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

### 4.1 Product perspective
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[Describe the product context, major components, users, and external systems. Add a Mermaid context diagram if it improves clarity.]

### 4.2 Assumptions and dependencies
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| ID | Assumption / dependency | Impact if false or unavailable | Validation / owner |
|---|---|---|---|
| A-01 | [statement] | [impact] | [action / name] |

## 5. Product features and functional requirements
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

The following Lead Management requirements are mapped one-to-one to FR-001–FR-017 in `src/specs/006-pa3-lead-management/spec.md`. These IDs are now the PA3 Vision identifiers for this feature; the detailed behavior and acceptance scenarios remain in the feature specification and linked Part D use cases.

| Feature ID | Feature | Functional requirement ID and statement | Actor(s) | Priority | Acceptance condition |
|---|---|---|---|---|---|
| LM-01 | Lead intake | FR-001: The system shall create leads with valid contacts, source, course interests, and required owner. | Counselor, Manager | High | Saved lead is New, owned, and has an initial history event. |
| LM-02 | Duplicate prevention | FR-002: The system shall normalize contact values and check organization leads, including archived records, for possible matches. | Counselor, Manager | High | Matching normalized contacts trigger confirmation before save. |
| LM-03 | Privacy-safe duplicate handling | FR-003: The system shall warn about possible learner or shared-guardian matches without revealing another lead's identity or contact details. | Counselor, Manager | High | Warning is generic and requires explicit confirmation. |
| LM-04 | Access control | FR-004: The system shall enforce organization and role-based lead access on the server. | Counselor, Manager | High | Counselor and Manager lead access follows assigned-owner/team scope; Admin assignment authority is specified in FR-013. |
| LM-05 | Lead list | FR-005: The system shall provide a paginated active-lead list, newest first, with masked contacts. | Counselor, Manager | High | Results are scoped, paginated, and mask contact values. |
| LM-06 | Lead filters | FR-006: The system shall combine supported keyword, stage, owner, date, and source filters within the caller's scope. | Counselor, Manager | High | All supplied filters apply together without widening scope. |
| LM-07 | Quick search | FR-007: The system shall search supported fields across accessible active leads. | Counselor, Manager | High | Results exclude archived and inaccessible leads. |
| LM-08 | Lead detail | FR-008: The system shall show full lead details and authorized actions after validating access. | Counselor, Manager | High | Authorized users see details; inaccessible records disclose no protected data. |
| LM-09 | Lead editing | FR-009: The system shall allow profile/context edits while protecting owner, stage, archive, creator, and history fields. | Counselor, Manager | High | Allowed edits save; protected fields cannot be changed through generic edit. |
| LM-10 | Stage transitions | FR-010: The system shall enforce the approved stage transition matrix, terminal Enrolled stage, and required Lost reasons. | Counselor, Manager | High | Invalid transitions and reasonless Lost/reopen requests are rejected. |
| LM-11 | Stage history | FR-011: The system shall append immutable actor/time/from/to history for successful stage changes. | Counselor, Manager | High | Every committed transition has its matching history event. |
| LM-12 | Lead archive | FR-012: The system shall soft-archive eligible non-Enrolled leads and exclude them from active views while retaining them for duplicate checks. | Manager | Medium | Archived data/history remain; active list/search omit the lead. |
| LM-13 | Lead assignment | FR-013: The system shall support single and bulk assignment up to 50 with active-assignee, scope, and concurrency checks. | Manager, Admin | High | Unauthorized, stale, or invalid all-or-nothing assignment is rejected. |
| LM-14 | Handover history | FR-014: The system shall record each ownership handover with prior/new owner, actor, time, note, and operation ID. | Manager, Admin | High | Every committed owner change has an attributable event. |
| LM-15 | Assignment support | FR-015: The system shall display Counselor workload, transfer open tasks/appointments, and notify the new owner after commit. | Manager, Admin | High | Work transfers atomically; notification intent is retried after commit. |
| LM-16 | Mutation audit | FR-016: The system shall audit each committed lead mutation in the same transaction as the business change. | Counselor, Manager, Admin | High | Audit failure rolls back the mutation and required history. |
| LM-17 | Safe errors | FR-017: The system shall distinguish validation, authorization, not-found, conflict, and operational failures without leaking protected data. | Counselor, Manager, Admin | High | Each failure returns its safe, documented category. |

### 5.1 Functional requirement detail (optional per requirement)
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

#### FR-[ID]: [short requirement name]
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- **Statement:** [The system shall...]
- **Rationale/source:** [user need, stakeholder, or evidence]
- **Priority:** [High / Medium / Low]
- **Acceptance condition:** [testable, observable result]
- **Related requirements/use cases:** [IDs]

## 6. Non-functional requirements
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| NFR ID | Quality attribute / constraint | Requirement (measurable where possible) | Rationale | Verification method |
|---|---|---|---|---|
| NFR-001 | [performance / security / usability / reliability / compatibility / etc.] | [The system shall...] | [reason] | [inspection, measurement, test, etc.] |

## 7. Traceability to use cases
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Requirement ID | Use-case ID(s) | Notes / coverage status |
|---|---|---|
| FR-001 | UC-LM-01 | Covered in 006 feature specification. |
| FR-002 | UC-LM-01, UC-LM-04 | Covered; includes archived candidates and normalized contacts. |
| FR-003 | UC-LM-01, UC-LM-04 | Covered; privacy-safe duplicate warning. |
| FR-004 | UC-LM-01–UC-LM-08 | Shared server-side organization/role scope. |
| FR-005 | UC-LM-02 | Covered; active list is paginated and contacts are masked. |
| FR-006 | UC-LM-02 | Covered; filters are conjunctive and scope-preserving. |
| FR-007 | UC-LM-07 | Covered; search is limited to accessible active leads. |
| FR-008 | UC-LM-03 | Covered; detail access is validated before disclosure. |
| FR-009 | UC-LM-04 | Covered; profile allowlist and protected fields are specified. |
| FR-010 | UC-LM-05 | Covered; transition matrix and Lost reason rules are specified. |
| FR-011 | UC-LM-01, UC-LM-05 | Covered; initial stage and transition history are required. |
| FR-012 | UC-LM-06 | Covered; soft archive, retained duplicate candidacy. |
| FR-013 | UC-LM-08 | Covered; single/bulk assignment, scope, and concurrency. |
| FR-014 | UC-LM-08 | Covered; immutable handover attribution. |
| FR-015 | UC-LM-08 | Covered; workload, open-work transfer, and post-commit notifications. |
| FR-016 | UC-LM-01, UC-LM-04–UC-LM-06, UC-LM-08 | Covered; transactional audit semantics. |
| FR-017 | UC-LM-01–UC-LM-08 | Shared safe error behavior. |

## 8. Open issues
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| ID | Question / issue | Owner | Due date | Status |
|---|---|---|---|---|
| OI-01 | [issue] | [name] | [date] | [open / resolved] |

## Appendix A. AI usage declaration or notes
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[Include the team's truthful declaration and supporting detail in the designated AI Usage Report. If AI assisted with this document, cross-reference the relevant log entry. Do not omit required disclosure.]
