# Use-Case Specification: UC-002 — Generate AI Email Draft
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature | F09 — AI Email Draft Assistant |
| Version / date | 0.2 / 2026-11-06 |
| Status | Prototype included; peer review and shared-document alignment pending |
| Primary actors | Admissions Counselor; Admissions Manager |
| Related functional requirements | FR-019 — Transient AI email drafts |

## 1. Brief description
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case allows an Admissions Counselor or Admissions Manager to generate an email draft for a lead they are authorized to access. From the lead detail screen, the user opens the AI email form, selects an email purpose, one suitable course from the options presented for that lead, a language, and a writing tone, and explicitly requests generation. The AI service returns an email subject and body for the user to review, edit, regenerate, or copy to an external email application for manual sending. The draft is used only during the current interaction and is not saved for later retrieval. The CRM does not send the email.

## 2. Actors
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actors:**
  - **Admissions Counselor:** Generates and reviews email drafts for assigned leads within their authorized scope.
  - **Admissions Manager:** Generates and reviews email drafts for leads within the Manager’s authorized management scope. The action is available when the Manager opens an accessible lead, even though drafting is normally performed by Counselors.
- **Supporting actor / external system:**
  - **AI Service Provider:** Receives permitted, sanitized context and generation options and returns a subject and body. It does not send email.

## 3. Preconditions
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The user is authenticated with an active account and a valid session.
2. The user is an Admissions Counselor with access to the assigned lead, or an Admissions Manager with access to the lead within the Manager’s authorized management scope.
3. The lead exists and its detail screen is open.

The availability of the AI provider and the completeness of form context are checked during execution; they are not assumed prerequisites that exclude failure flows.

## 4. Trigger
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user selects **Draft Email with AI** on the lead detail screen.

## 5. Basic flow — main success scenario
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Selects **Draft Email with AI** on the lead detail screen. [UI-01]
2. **System:** Opens an email drafting form for the current lead. The lead identity is displayed without requiring the user to select the lead again.
3. **System:** Displays the email-purpose options, Vietnamese/English language options, writing-tone choices, and suitable course options for the current lead. Where required by the selected purpose, the form provides the lead's relevant appointment options.
4. **Actor:** Selects a purpose, exactly one course, a language, a writing tone, and an applicable appointment when required. Available purposes are consultation, follow-up, appointment confirmation, and trial reminder.
5. **Actor:** Selects **Generate Draft**. [UI-02]
6. **System:** Revalidates the session, active account, lead access, form selections, contextual associations, and generation quota. It retrieves only permitted lead/course information, relevant appointment details, and recent consultation context.
7. **System:** Sends the sanitized context and selected options to the AI service. A generation-in-progress indicator is displayed and duplicate generation submissions are disabled while the request is pending.
8. **System:** Validates the AI response and displays an editable **Subject** and **Body** in the current drafting interaction.
9. **Actor:** Reviews the draft and edits the subject or body as needed. [UI-03]
10. **Actor:** Selects the copy action for the subject or body.
11. **System:** Copies the selected content and displays a success message. [UI-03] The user can repeat the copy action for the other field.
12. **Actor:** Uses an external email application to send the reviewed content manually, if desired, and closes the drafting form when finished. Sending and its delivery status are outside this use case.
13. **System:** Ends the drafting interaction without saving the draft for later retrieval. Lead, task, course, appointment, and enrollment records remain unchanged.

## 6. Alternative flows and exceptions
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Regenerate a draft
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow steps 8–9.
1. **Actor:** Changes generation options if needed and selects **Regenerate**.
2. **System:** Revalidates access, input and quota and submits a new generation request. Regeneration is also subject to the generation quota.
3. **System:** Keeps the current draft available if generation fails. A replacement is displayed only after the new response is valid.
- **Resolution:** Rejoins at step 8 after successful regeneration; otherwise follows the applicable error flow below. The user must be warned before a successful replacement discards manual edits.

### 6.2 Missing or invalid form values
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6.
1. **System:** Detects a missing purpose, language, tone, or course; an unsupported option; more than one selected course; or an appointment selection required by the email purpose.
2. **System:** Does not call the provider and displays a field-specific message, such as **Select one course**, **Select a writing tone**, or **Select an appointment for this email purpose**.
3. **Actor:** Corrects the selections and requests generation again.
- **Resolution:** Returns to step 6.

### 6.3 Required context is unavailable or has changed
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow steps 3 or 6.
1. **System:** Finds no selectable suitable course, no applicable appointment for an appointment-based purpose, or a selected association that is no longer valid.
2. **System:** Explains the missing or changed information and does not generate an email using invented course or appointment details.
3. **Actor:** Selects another valid option/purpose, or leaves the form to have the relevant CRM information updated through its existing workflow.
- **Resolution:** Returns to step 3 when valid context is available, or ends the use case. A context-update workflow is not implemented again within F09.

### 6.4 Expired session or deactivated account
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Any protected request.
1. **System:** Rejects the request and does not initiate a provider call.
2. **System:** For an invalid session, displays **Your session has expired or is invalid. Please sign in again** and redirects to login. For a deactivated account, ends the session and displays **Your account has been deactivated. Please contact your manager**.
- **Resolution:** Ends the use case. Account and session management belong to F01–F02. No saved draft is available to restore later.

### 6.5 Lead or contextual data is outside the authorized scope
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow steps 3 or 6, including regeneration.
1. **System:** Detects unauthorized lead access or a course/appointment association inconsistent with the selected lead and permitted context.
2. **System:** Rejects the request, makes no provider call, and returns no restricted context. It displays **You do not have permission to use this lead or selected context**.
- **Resolution:** The user returns to an authorized lead or ends the use case. Hiding unavailable controls does not replace server-side access checks.

### 6.6 Generation quota exceeded
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6 or regeneration validation.
1. **System:** Detects that the generation quota has been exhausted.
2. **System:** Does not call the provider and displays **Your AI generation limit has been reached. Please try again after the limit resets**. If reset information is available, it is displayed.
3. **System:** Keeps any existing draft editable and copyable during the current interaction.
- **Resolution:** The user may edit/copy the existing draft, retry after reset, or end the use case.

### 6.7 Provider unavailable, timeout, connection failure, or invalid response
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow steps 7–8 or regeneration.
1. **System:** Detects a failure and displays an appropriate message:
   - **AI service is unavailable. Please try again later.**
   - **Generation timed out. Please try again.**
   - **Unable to connect. Please check your connection and try again.**
   - **The AI response could not be used. Please generate a new draft.**
2. **System:** Stops the progress indicator, restores generation controls, preserves current form selections and any previous valid draft, and does not present the failed response as a usable draft.
3. **Actor:** Retries explicitly or continues editing/copying the existing draft.
- **Resolution:** Returns to step 6 on retry, or step 9 if an existing draft is used. Other CRM features remain usable.

### 6.8 Clipboard copy fails
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 11.
1. **System:** Displays **Unable to copy automatically. Please select the text and copy it manually**.
2. **System:** Keeps the subject and body selectable and editable.
3. **Actor:** Copies the content manually or retries the copy action.
- **Resolution:** Continues at step 12 after copying, or ends without sending.

### 6.9 Cancel or close the drafting interaction
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Any step after the form opens.
1. **Actor:** Closes/cancels the form or leaves the lead detail screen.
2. **System:** Informs the user that the draft is not saved and that leaving discards the current draft. After confirmation, it ends the interaction. Any late provider response must not reopen the closed form or appear against another lead.
- **Resolution:** Ends the use case without saving the draft or modifying CRM business records. Closing the browser or reloading may discard the draft without a recoverable copy.

## 7. Postconditions
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- An authorized user has received an editable email subject and body and can copy the reviewed content during the current interaction.
- The application has not sent an email or recorded an email delivery status.
- The draft is not saved for later retrieval. Lead, task, course, appointment, and enrollment records remain unchanged.

### Minimal guarantee / failure outcome
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- No unauthorized context is disclosed or submitted to the provider.
- Existing business records remain unchanged; failure of AI generation does not prevent other CRM workflows.
- Generation or copy failure does not erase an existing valid draft while the interaction remains open. Closing the interaction discards the unsaved draft.

## 8. Special requirements
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| ID | Requirement |
|---|---|
| F09-SR-01 | Only Manager and Counselor roles apply. Check active identity and current data access on each context/generation request. Manager access follows the authorized management scope; Counselor lead access is limited to assigned leads. |
| F09-SR-02 | The entry point is the lead detail screen, not a separate menu item. The current lead is fixed for the interaction. Generation requires an explicit user action. |
| F09-SR-03 | Present suitable course options for the current lead and require exactly one selection. F09 consumes that list; it does not define or implement a new course recommendation algorithm. |
| F09-SR-04 | Languages are Vietnamese and English. The user selects an appropriate writing tone from the available choices; this use case does not prescribe an exhaustive tone list. Tone refers to writing style, not voice input or speech generation. |
| F09-SR-05 | Supported purposes follow the existing Vision: consultation, follow-up, appointment confirmation, and trial reminder. Appointment-based messages use an applicable appointment for the selected lead and course, not an invented time or class. An appointment is selected from the existing relevant appointments for appointment-based purposes; F09 does not create a new appointment. |
| F09-SR-06 | Only whitelisted, necessary lead/course/appointment/recent consultation context may be submitted. Exclude credentials, tokens, unrelated records, and unnecessary personal/contact data. Do not render generated content as executable markup. |
| F09-SR-07 | Provider integration follows DEC-12: generation completes or times out within 20 seconds, and the quota is 10 generations per user per hour, including regeneration. |
| F09-SR-08 | Generated subject and body remain editable. Regeneration must not silently destroy manual edits. Copy failure allows manual text selection. The user remains responsible for reviewing accuracy and manually sending from an external email application. |
| F09-SR-09 | Draft content is transient for this interaction. No saved draft list, draft history, autosave, or later retrieval is provided. Existing backend draft persistence must be aligned separately; this specification does not authorize deleting existing stored data. |
| F09-SR-10 | AI failure must not block core CRM operations. Show actionable errors without exposing provider secrets, raw SQL, stack traces, or restricted context. Disable duplicate submissions while a generation request is pending. |

## 9. Extension points and related use cases
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

No additional formal include/extend relationship is asserted by this draft. Authentication is a precondition; related features provide authorized context rather than repeating their complete workflows in F09.

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Access precondition | Before step 1; protected requests | F01 — Authentication and session management | Requires an active identity and valid session. |
| Entry/context dependency | Steps 1–3 and 6 | F03 — Lead management | Opens from an accessible lead and reads its permitted details. |
| Data dependency | Steps 3–6 | F05 — Course catalog / suitable course options | Supplies selectable courses; F09 adds no recommendation algorithm. |
| Data dependency | Step 6 | F06 / UC-001 — Log Lead Interaction | Uses permitted recent consultation context without requiring users to log a new interaction. |
| Data dependency | Steps 3–6 | F06 / UC-003 — Schedule Placement and Trial | Supplies relevant existing appointments for appointment-based email purposes; F09 does not create appointments. |

## 10. UI prototype evidence
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

PNG preview UI prototypes rendered directly to PNG in Huy’s established visual style. Values are illustrative; no live AI or SQL execution is claimed. Related alternate states share an evidence page to avoid duplicate images. Open each PNG at full size to inspect its panels.

[Prototype gallery](../Prototypes/F09/UC-002/index.html)

| Screen ID | Screen / state | Flow step(s) / branch | Screenshot | PNG preview |
|---|---|---|---|---|
| UI-01 | Lead detail: drafting entry point | Basic 1 | [UI-01_Lead-Detail-Drafting-Entry-Point.png](../Prototypes/F09/UC-002/UI-01_Lead-Detail-Drafting-Entry-Point.png) | [UI-01_Lead-Detail-Drafting-Entry-Point.png](../Prototypes/F09/UC-002/UI-01_Lead-Detail-Drafting-Entry-Point.png) |
| UI-02 | Drafting form and single-course selection | Basic 2–6 | [UI-02_AI-Drafting-Form-And-Course-Selection.png](../Prototypes/F09/UC-002/UI-02_AI-Drafting-Form-And-Course-Selection.png) | [UI-02_AI-Drafting-Form-And-Course-Selection.png](../Prototypes/F09/UC-002/UI-02_AI-Drafting-Form-And-Course-Selection.png) |
| UI-03 | Generated draft, editing, regeneration and copy success | Basic 7–13; 6.1 | [UI-03_Generated-Draft-Editing-Regeneration-And-Copy.png](../Prototypes/F09/UC-002/UI-03_Generated-Draft-Editing-Regeneration-And-Copy.png) | [UI-03_Generated-Draft-Editing-Regeneration-And-Copy.png](../Prototypes/F09/UC-002/UI-03_Generated-Draft-Editing-Regeneration-And-Copy.png) |
| UI-04 | Validation and unavailable context | 6.2–6.3 | [UI-04_Validation-And-Unavailable-Context.png](../Prototypes/F09/UC-002/UI-04_Validation-And-Unavailable-Context.png) | [UI-04_Validation-And-Unavailable-Context.png](../Prototypes/F09/UC-002/UI-04_Validation-And-Unavailable-Context.png) |
| UI-05 | Generation progress and recoverable service failures | Basic 7; 6.6–6.7 | [UI-05_Generation-Progress-And-Service-Failures.png](../Prototypes/F09/UC-002/UI-05_Generation-Progress-And-Service-Failures.png) | [UI-05_Generation-Progress-And-Service-Failures.png](../Prototypes/F09/UC-002/UI-05_Generation-Progress-And-Service-Failures.png) |
| UI-06 | Authentication and authorization failures | 6.4–6.5 | [UI-06_Authentication-And-Authorization-Failures.png](../Prototypes/F09/UC-002/UI-06_Authentication-And-Authorization-Failures.png) | [UI-06_Authentication-And-Authorization-Failures.png](../Prototypes/F09/UC-002/UI-06_Authentication-And-Authorization-Failures.png) |
| UI-07 | Regeneration and close confirmations | 6.1; 6.9 | [UI-07_Regeneration-And-Close-Confirmations.png](../Prototypes/F09/UC-002/UI-07_Regeneration-And-Close-Confirmations.png) | [UI-07_Regeneration-And-Close-Confirmations.png](../Prototypes/F09/UC-002/UI-07_Regeneration-And-Close-Confirmations.png) |
| UI-08 | Clipboard failure and manual copy fallback | 6.8 | [UI-08_Clipboard-Failure-And-Manual-Copy.png](../Prototypes/F09/UC-002/UI-08_Clipboard-Failure-And-Manual-Copy.png) | [UI-08_Clipboard-Failure-And-Manual-Copy.png](../Prototypes/F09/UC-002/UI-08_Clipboard-Failure-And-Manual-Copy.png) |

![UI-01 — Lead detail: drafting entry point](../Prototypes/F09/UC-002/UI-01_Lead-Detail-Drafting-Entry-Point.png)

![UI-02 — Drafting form and single-course selection](../Prototypes/F09/UC-002/UI-02_AI-Drafting-Form-And-Course-Selection.png)

![UI-03 — Generated draft, editing, regeneration and copy success](../Prototypes/F09/UC-002/UI-03_Generated-Draft-Editing-Regeneration-And-Copy.png)

![UI-04 — Validation and unavailable context](../Prototypes/F09/UC-002/UI-04_Validation-And-Unavailable-Context.png)

![UI-05 — Generation progress and recoverable service failures](../Prototypes/F09/UC-002/UI-05_Generation-Progress-And-Service-Failures.png)

![UI-06 — Authentication and authorization failures](../Prototypes/F09/UC-002/UI-06_Authentication-And-Authorization-Failures.png)

![UI-07 — Regeneration and close confirmations](../Prototypes/F09/UC-002/UI-07_Regeneration-And-Close-Confirmations.png)

![UI-08 — Clipboard failure and manual copy fallback](../Prototypes/F09/UC-002/UI-08_Clipboard-Failure-And-Manual-Copy.png)

## 11. Glossary
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term | Definition |
|---|---|
| Draft | Editable AI-generated subject and body available only during the current interaction. |
| Writing tone | The email's wording/style, not audio input or synthesized speech. |
| Manual sending | Sending from the user's external email application; no sending action, integration, or delivery tracking in F09. |
