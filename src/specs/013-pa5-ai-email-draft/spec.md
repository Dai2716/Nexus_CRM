# Feature Specification: AI Email Draft Assistant
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Feature**: `013-pa5-ai-email-draft`

**Created**: 2026-12-12

**Status**: Implemented — ready for peer review (2026-12-20). Mock/controlled technical verification is recorded; Reviewer: Nguyen Quang Huy. A synthetic Gemini live smoke check (4/4 PASS, 1.2–3.0 s) is recorded in verification section 9; a structured human review of live wording and tone is still outstanding.

**Traceability**: PA5 F09/UC-002; project FR-019; NFR-006; F09-SR-01 through F09-SR-10; DEC-12 as referenced by the baseline use case.

**Input**: Ly requests a Lead-context email assistant that generates editable subject/body text, allows direct manual edits and copying into an external email application, and accepts feedback to rewrite the current draft. Nguyen Quang Huy is the designated reviewer, confirmed by Ly on 2026-12-12. Naming the reviewer does not record a completed review.

## User Scenarios & Testing
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

### User Story 1 - Generate a contextual email (Priority: P1)
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

As a Counselor or Manager, I want to generate an email from the Lead I am currently advising so that I can prepare relevant communication using verified CRM context.

**Why this priority**: Generating a usable contextual draft is the core F09 outcome.

**Independent Test**: Using a synthetic Lead within the user's current scope, open its drafting form, select valid options, generate a draft and verify its editable subject and body against the supplied facts. Test each supported purpose and both languages with controlled inputs.

**Acceptance Scenarios**:

1. **AC-101**: Given an active Counselor viewing an assigned Lead, when the user selects **Draft Email with AI**, then the form opens for that Lead without asking the user to select a Lead again. An active Manager can do the same for a Lead within current management scope.
2. **AC-102**: Given the open form, when drafting options are displayed, then the user can choose consultation, follow-up, appointment confirmation or trial reminder; exactly one suitable course; Vietnamese or English; and a writing tone. Appointment-based purposes also offer applicable existing appointments for the selected Lead and course.
3. **AC-103**: Given complete valid selections, when the user explicitly selects **Generate Draft**, then current identity, role, Lead scope, contextual associations and generation quota are checked before any provider call. Generation starts only after those checks pass.
4. **AC-104**: Given a valid provider response, when generation completes, then editable subject and body fields appear in the selected language and tone, use the selected purpose and supplied facts, and do not invent prices, dates, schedules or commitments. Appointment confirmation and trial reminder include the verified selected appointment details.
5. **AC-105**: Given a missing or unsupported option, multiple selected courses, unavailable suitable courses, a required appointment that is missing, or a changed contextual association, when the user requests generation, then a useful validation/context message appears and the provider is not called. The form does not silently substitute another course or appointment.
6. **AC-106**: Given an Admin, a Counselor who no longer owns the Lead, a user outside the organization/scope, an expired session or an inactive account, when context or generation is requested, then access is rejected without submitting restricted data to the provider. Historical read-only Lead access does not grant F09 access to a former Counselor owner. F01 supplies the applicable sign-in/account handling.

### User Story 2 - Edit, rewrite and copy the current draft (Priority: P1)
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

As a Counselor or Manager, I want to edit generated text myself or ask AI to rewrite it with feedback, then copy the final text for manual sending.

**Why this priority**: The user must retain control of wording and factual accuracy before sending.

**Independent Test**: Start with a controlled valid draft in an open interaction. Edit both fields, copy each field, request a rewrite with feedback, and verify replacement confirmation and failure retention independently of initial generation quality.

**Acceptance Scenarios**:

1. **AC-201**: Given a displayed draft, when the user types directly into subject or body, then the text changes immediately without a new AI request. Copying either field copies its current edited value rather than the original generated value.
2. **AC-202**: Given an existing draft, when the user enters feedback such as "Make it shorter" or "Use a friendlier tone" and selects **Rewrite**, then the request uses the current draft, feedback, current options and permitted verified context. Feedback cannot override access rules, introduce unrelated records or authorize invented business facts.
3. **AC-203**: Given an existing draft, when the user selects regenerate without feedback, then a new draft may be generated from the current valid options and context. Feedback is optional; generation and rewriting require an explicit user action.
4. **AC-204**: Given manual edits, when a valid replacement would overwrite them, then the user must confirm before replacement. Declining keeps the existing text. The current draft is retained until a valid replacement is accepted; a failed rewrite never replaces it.
5. **AC-205**: Given a rewrite request, when it is submitted, then current authorization, context and quota are rechecked. If a request is already in progress, duplicate submission from the same drafting form is disabled.
6. **AC-206**: Given a copy action, when automatic copying succeeds, then success feedback appears. If copying fails, then a useful message explains manual copying and the subject/body remain selectable and editable.
7. **AC-207**: Given copied text, when the user opens an external email application, then the user can paste and send it manually. F09 neither sends the message nor records a delivery status.

### User Story 3 - Recover from failures and end the interaction safely (Priority: P1)
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

As a Counselor or Manager, I want clear failure feedback and predictable draft disposal so that AI assistance does not interrupt CRM work or leave retrievable draft history.

**Why this priority**: Transient drafts are required by FR-019, and AI failures must not block core CRM workflows.

**Independent Test**: Use a controlled provider to simulate timeout, unavailability, malformed output and quota exhaustion with and without an existing draft. Then close, reload and switch Leads to verify disposal and isolation.

**Acceptance Scenarios**:

1. **AC-301**: Given a valid generation or rewrite request, when the provider does not finish in time, then the user receives a timeout outcome within 20 seconds of starting generation, the progress indicator stops and appropriate retry controls return. The same bound applies to successful generation.
2. **AC-302**: Given provider unavailability, connection failure, unusable output or exhausted quota, when the request ends, then an actionable error appears without exposing secrets or restricted context. Current form selections and any existing valid draft/manual edits remain available while the authorized interaction remains open.
3. **AC-303**: Given the user's generation quota has been consumed, when another generation or rewrite is requested, then no provider call starts and the limit/reset guidance appears. The limit is 10 generations per user per hour across Leads, including rewrites, not 10 per Lead or browser tab.
4. **AC-304**: Given an open drafting interaction, when the user closes it or navigates away, then the application warns that the draft is not saved. Confirming discards the draft; cancelling keeps the current interaction. Reloading or closing the browser can discard it without recovery.
5. **AC-305**: Given a request is in progress, when its interaction is closed or the user moves to another Lead, then a late response does not reopen the form, restore the discarded draft or populate another Lead's form.
6. **AC-306**: Given a draft has been generated or edited, when the user ends the interaction and later returns, then the application offers no saved draft, autosave, history or retrieval operation for that draft. Generation, manual editing and copying do not change Lead, course, task, appointment, stage or enrollment records.
7. **AC-307**: Given an AI provider failure or disabled AI service, when the user continues with authorized Lead, interaction and follow-up task workflows, then those workflows remain usable. A sample/mock draft is visibly identified and is never represented as successful live generation.

### Edge Cases
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

- A Lead is reassigned, a user's team changes, or an account/session becomes invalid between form opening and generation or rewrite: recheck access before submitting context; F01 handling takes precedence over retaining an authorized interaction.
- A course is hidden, an appointment is cancelled, or an association changes after selection: reject the stale selection rather than inventing or substituting context.
- F05 has no suitable course because assessment/profile inputs are missing: explain the unavailable context; F09 does not add its own matching algorithm or fabricate suitability.
- A generated response has an empty subject/body, missing fields, unusable structure or truncated text: treat it as an invalid response, not a usable draft.
- A user adds instructions or personal details to feedback or manually edited text: apply the same permitted-context restrictions to any text submitted for rewriting. User text and CRM notes cannot override system rules.
- Double-clicks, concurrent tabs or rapid retries must not bypass the per-user limit. A retry is another explicit generation attempt; hidden retries must not extend the 20-second bound or evade quota.
- Copy is unavailable, the user declines replacement, or regeneration fails after manual edits: retain the current editable text while the interaction remains open.
- An old stored draft exists from the legacy implementation: the new F09 interaction provides no retrieval/history capability; this feature specification does not authorize deleting historical data.

## Requirements
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

### Functional Requirements
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

The `F09-FR-*` identifiers below are local feature requirements. They refine project FR-019 and do not renumber or replace the project's functional requirements.

| ID | Requirement | Acceptance coverage |
|---|---|---|
| F09-FR-001 | The system MUST offer drafting from the current Lead Detail interaction and keep the Lead fixed for that interaction. | AC-101, AC-305 |
| F09-FR-002 | Only active authenticated Managers and Counselors within current authorized Lead scope MUST be allowed to read drafting context or request generation/rewrite. Admin and former-owner read-only access MUST NOT grant this capability. | AC-103, AC-106, AC-205 |
| F09-FR-003 | The user MUST select one of four purposes, exactly one suitable course, Vietnamese or English, and an available writing tone. Appointment-based purposes MUST require a relevant existing Lead/course appointment. | AC-102, AC-105 |
| F09-FR-004 | Context and associations MUST be revalidated before each provider request. Missing, unavailable, stale or unauthorized context MUST prevent the call without disclosing restricted records. | AC-103, AC-105, AC-106, AC-205 |
| F09-FR-005 | The system MUST submit only whitelisted necessary context, options and permitted user text. It MUST exclude credentials, tokens, unrelated records and unnecessary personal/contact data, including during rewriting. | AC-103, AC-106, AC-202 |
| F09-FR-006 | Generated content MUST follow the requested purpose, language and tone and use verified supplied facts. It MUST NOT invent pricing, schedules, dates, availability or commitments. | AC-104, AC-202 |
| F09-FR-007 | The system MUST validate returned subject and body before displaying a usable draft; unusable responses MUST follow failure handling. | AC-104, AC-302 |
| F09-FR-008 | Subject and body MUST remain directly editable; manual edits and copying MUST NOT trigger an AI generation. Generated/user text MUST be displayed as inert editable text. | AC-201, AC-206 |
| F09-FR-009 | The user MUST be able to regenerate and to rewrite with optional free-text feedback using the current edited draft and verified context. | AC-202, AC-203, AC-205 |
| F09-FR-010 | A valid replacement MUST NOT discard manual edits without confirmation. Generation failure or declined replacement MUST keep the current draft. | AC-204, AC-302 |
| F09-FR-011 | Copy actions MUST use the latest edited subject/body, show success feedback, and allow manual selection/copy when automatic copying fails. | AC-201, AC-206 |
| F09-FR-012 | The application MUST NOT send email, request email-provider access or record delivery status for this flow. Sending remains a manual action outside CRM. | AC-207 |
| F09-FR-013 | Draft subject/body, revision feedback and draft versions MUST remain limited to the current interaction, with no application autosave, saved history or later retrieval. They MUST NOT be retained in application audit or diagnostic logs. | AC-306 |
| F09-FR-014 | Closing or leaving MUST warn of draft disposal; confirmed closure MUST end the interaction. Responses from ended or superseded interactions MUST NOT restore content or cross Lead boundaries. | AC-304, AC-305 |
| F09-FR-015 | Generation and rewriting MUST finish or report timeout within 20 seconds and enforce a limit of 10 generations per user per hour across interactions, including regeneration. | AC-301, AC-303 |
| F09-FR-016 | While a request is in progress, the form MUST show progress and prevent duplicate submissions; completion/failure MUST restore appropriate controls. | AC-205, AC-301, AC-302 |
| F09-FR-017 | Disabled service, quota exhaustion, timeout, connection failure and invalid output MUST produce actionable errors without secrets, raw provider payloads or restricted context. Mock output MUST be identified separately from live output. | AC-302, AC-303, AC-307 |
| F09-FR-018 | F09 and provider failures MUST preserve core CRM availability and MUST NOT mutate Lead, task, course, appointment, stage or enrollment business records. Existing historical stored data MUST be preserved during alignment. | AC-306, AC-307 |

### Key Entities
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

- **Authorized Lead context**: The fixed Lead and permitted recipient/course/appointment/recent consultation facts available to the current user. This is read from existing CRM workflows.
- **Drafting options**: Purpose, one selected suitable course, language, tone and an appointment when required.
- **Current draft**: Editable subject and body, with the user's latest manual changes, available only while the interaction remains open.
- **Rewrite feedback**: Optional instructions explicitly submitted with the current draft to request another version. This is not a saved chat/conversation history.
- **Generation allowance**: Per-user hourly usage information needed to enforce quota. It must not retain draft content or feedback.
- **Interaction lifecycle**: Open, generating/rewriting, displaying/editing, failed and closed states. A response belongs only to the still-current Lead interaction.

## Success Criteria
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

### Measurable Outcomes
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

- **SC-001**: Controlled acceptance examples cover all four purposes in both supported languages. Each valid result contains a nonempty subject/body, follows the requested tone and purpose, and contains no contradictory or invented business facts.
- **SC-002**: For each of subject and body, copied text exactly matches the user's current edited value; manual editing and copying cause zero new AI generations.
- **SC-003**: Feedback-based rewrite and option-based regeneration are both demonstrated. Every tested rewrite failure or declined replacement preserves the previous draft and manual edits.
- **SC-004**: Every timed generation/rewrite test completes or produces timeout feedback within 20 seconds. Controlled quota tests allow no more than 10 accepted attempts per user per hour, including requests from different Leads/tabs.
- **SC-005**: All designed invalid-identity, role, ownership, organization and context-association cases prevent provider submission and restricted-data disclosure.
- **SC-006**: Close, reload, return-to-Lead and switch-Lead tests show zero recovered closed drafts and zero late responses displayed in another interaction. Persistence/log inspection finds no new retained draft content or feedback.
- **SC-007**: After each simulated AI failure, the user can continue the authorized Lead, interaction and follow-up task smoke workflows; F09 causes no changes to existing business records and sends no email.
- **SC-008**: At least 10 reviewed F09 functional test cases are designed and executed for PA5 with input facts, expected content criteria, actual results, date and Pass/Fail. Failures link to bugs with reproduction steps, expected/actual behavior, severity, status and retest evidence. Automated mock tests, browser results and live-provider results are recorded separately.

## Assumptions and Dependencies
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

- **Baseline**: [PA3 F09/UC-002](../../../docs/management/PAs/PA3/D_Use_Case_Specifications/F09/UC-002_Generate_AI_Draft.md), [PA3 Vision](../../../docs/management/PAs/PA3/B_Vision/Vision_Document.md) and [PA4 Use Case Model](../../../docs/management/PAs/PA4/C_Use_Case_Model/Use_Case_Model.md) supply the feature boundaries. Ly's 2026-12-12 clarification adds rewriting through free-text feedback on the current draft. Earlier prototypes do not establish implementation or test completion.
- **F01/F02** supply active identity, session and team membership. F09 rechecks these without implementing a new authentication flow.
- **F03** supplies the Lead Detail entry point and current authorization rules. Counselor scope is current assignment, not former-owner read-only history. Manager scope follows current Lead policy.
- **F05** supplies suitable course options. F09 uses that capability and does not define a new matching algorithm or bypass missing-profile validation. Multiple suggested intakes for one course do not permit selecting multiple courses.
- **F06** supplies relevant existing appointments and permitted recent consultation context. Appointment-based purposes are appointment confirmation and trial reminder. Trial reminder requires an applicable trial-class appointment; context must match the fixed Lead and selected course. F09 creates no appointment or interaction record.
- **Tone default for design**: Professional and friendly are the initial proposed choices. These are writing styles; voice/audio features are excluded. The baseline does not prescribe an exhaustive tone list.
- **Quota default for design**: Use a per-user rolling 60-minute window. Reserve one allowance only after input, authorization and context validation pass and before dispatching a provider request; a dispatched failed/timed-out attempt consumes that allowance. Rejected input, copy and local editing consume none. These operational defaults must be kept explicit in the later plan and tests.
- **Privacy boundary**: Apply context minimization to current draft text and feedback as well as CRM facts. Raw user text must not silently bypass that boundary. The later design must specify concrete field/content limits without changing this requirement.
- **Historical data**: FR-019 governs the new interaction and requires retiring retrieval/persistence behavior from active F09. It does not authorize deleting existing stored drafts or historical audits. Any data migration/deletion requires a separately reviewed scope.
- **Planning boundary**: The repository constitution references a backend requirements/BE index that is absent at its referenced active path. The later plan must resolve the authoritative BE linkage without inventing IDs; this draft traces directly to FR-019, F09/UC-002 and the baseline DEC-12 reference.

## Scope and Review Notes
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

This feature covers F09 generation, manual editing, feedback-based rewriting, copying, transient disposal, access checks and provider failure handling. It excludes email delivery, Gmail/SMTP integration, saved chat/draft histories, student/guardian login, changes to course matching, appointment creation, enrollment changes and destructive cleanup of historical data.

Ly subsequently authorized implementing F09 from this Spec Kit. The current implementation retires the persisted-draft routes/page while preserving historical data. Technical execution results and limits are in verification.md and the PA5 manual reports. Huy remains the assigned reviewer; this status does not claim his completed review or live-provider content acceptance.
