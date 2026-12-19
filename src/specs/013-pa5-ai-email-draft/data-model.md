# Data Model: AI Email Draft Assistant
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Status (2026-12-19)**: Quota metadata schema is implemented in `0018_ai_generation_quota.sql` and exercised only on an isolated test database in this increment. GET context reads the rolling quota without writes. Quota admission/maintenance and the transient drafting lifecycle remain design requirements; the legacy POST has not yet been replaced.

## Entity Boundaries and Retention
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Entity | Location | Retention |
|---|---|---|
| Authorized context | Existing CRM rows projected into request-local values | No new copy persisted; discard temporary values after request |
| Drafting interaction | Mounted dialog and minimal in-memory leave-guard context | Clear on confirmed closure, Lead change, unmount or forced logout |
| Current draft and candidate | Dialog memory only | No autosave/history; discard with interaction |
| Feedback | Dialog memory and current authorized rewrite request | No transcript or log retention |
| Quota attempt | Proposed PostgreSQL metadata table | Count in rolling 60-minute window; prune expired metadata |
| Legacy stored drafts | Existing `email_drafts` table | Preserve historical rows; no new reads/writes through F09 |

No browser storage, shared response cache, draft-history entity, delivery-status entity or saved conversation is introduced. HTTP context/generation/error responses use `Cache-Control: no-store`.

## Authorized Context Projection
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Read from current organization/actor scope, not from caller-supplied context. Reject archived or out-of-scope Leads. Managers follow current Lead management scope; Counselor access requires current ownership, excluding former-owner historical access.

| Projection | Source and validation | Provider representation |
|---|---|---|
| Lead identity | `leads.id`, current owner/org, archived state and recipient display names | Generic learner/guardian placeholders; raw IDs and full records excluded |
| Course options | Current F05 suggestions; unique `course_id`, retaining first-ranked order | Only facts for the single selected course: name/code, level, duration, configured tuition when needed |
| Appointment | Matching `appointments.lead_id`, `course_id`, organization, `scheduled` status, future start, valid end/type/room | Type, offset-aware start/end, location and fixed timezone; no user/appointment IDs |
| Recent consultation | At most three latest permitted `call`, `meeting`, `note` activities, ordered by `occurred_at DESC, id DESC` | Type, time and sanitized summary, at most 500 length units each |
| Sender/recipient salutation | Current permitted identity/Lead/guardian fields for local personalization | Placeholders restored only within the authorized request |

Appointment confirmation permits scheduled placement tests or trial classes; trial reminder permits scheduled trial classes only. Require matching selected course and future start. Legacy appointments with missing course/type are unavailable for these purposes; never guess associations. Consultation/follow-up need no appointment and must not add a specific unverified appointment.

Course suggestions can include multiple intakes and full-capacity results. F09 groups by course, does not reserve a seat or claim availability, and must not describe a full class as available. No suggestions or missing profile inputs prevent generation rather than triggering a new suitability algorithm.

Existing email/phone/contact values may be used only by the server-side minimizer to remove known contacts from free text; they are never added to provider context or generation responses. Do not serialize entire DB rows to build the prompt.

## Drafting Interaction State
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Field | Meaning |
|---|---|
| `leadId` | Fixed authorized Lead for this mounted interaction |
| `interactionToken` | Local token replaced on open/close/Lead change; not a persistence identifier |
| `requestToken` | Local sequence/token for the currently active request |
| `options` | Purpose, one course, language, tone and appointment when required |
| `subject`, `body` | Latest visible editable values; copy actions read these values |
| `editRevision` | Incremented on manual text edits, including edits while generation is running |
| `feedback` | Optional text used only for an explicit rewrite |
| `candidate` | Valid replacement text plus source revision/mode; not applied until safe acceptance |
| `status`, `errorCode` | UI lifecycle and safe message selector; not a server error dump |
| `abortController` | Cancels pending HTTP work; token checks independently prevent stale application |
| `quota` | Advisory latest snapshot, not trusted for admission decisions |

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> LoadingContext: open Lead dialog
    LoadingContext --> Ready: valid options loaded
    LoadingContext --> ContextError: missing or failed context
    ContextError --> LoadingContext: explicit retry
    Ready --> Generating: explicit generate
    Generating --> Editing: valid initial draft
    Generating --> Ready: generation failed
    Editing --> Rewriting: regenerate or feedback rewrite
    Rewriting --> Candidate: valid replacement
    Rewriting --> Editing: failure preserves current text
    Candidate --> Editing: accept replacement or keep current text
    LoadingContext --> Closed: confirmed leave or auth loss
    ContextError --> Closed: confirmed leave or auth loss
    Ready --> Closed: confirmed leave or auth loss
    Generating --> Closed: confirmed leave or auth loss
    Editing --> Closed: confirmed leave or auth loss
    Rewriting --> Closed: confirmed leave or auth loss
    Candidate --> Closed: confirmed leave or auth loss
```

Any ordinary leave request is confirmed while the interaction is open. Forced logout/access loss clears state without allowing a discard blocker to retain unauthorized content. For document unload the browser controls warning presentation; reload/close can discard without recovery.

A response is applied only if Lead ID, interaction token and request token still match. Compare candidate source revision against current revision and require confirmation before replacing manually edited text. If a candidate is declined, discard the candidate and retain the current draft. An older response must not overwrite a newer result. Clearing state includes candidate, feedback, placeholder maps, timers and listeners, not just the visible body field.

## Input and Output Validation
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Field | Proposed constraint |
|---|---|
| `operation` | `generate`, `regenerate`, `rewrite` |
| `leadId`, `courseId` | Required UUIDs, server-side association checked |
| `purpose` | `consultation`, `follow_up`, `appointment_confirmation`, `trial_reminder` |
| `language` | `vi`, `en` |
| `tone` | `professional`, `friendly` |
| `appointmentId` | Required UUID for appointment-based purposes; omitted for others |
| `currentDraft.subject` | Required only for rewrite; nonblank, at most 200 length units; no embedded CR/LF |
| `currentDraft.body` | Required only for rewrite; nonblank, at most 8,000 length units |
| `feedback` | Optional only for rewrite; trim, at most 1,000 length units |
| Provider subject/body | Same nonblank field limits; exactly these two output fields |

Lengths use JavaScript/Zod string length (UTF-16 code units), consistently on client and server. Reject rather than silently truncate user draft/feedback. Recent CRM summaries are explicitly bounded at projection time, after which sanitization can shorten/redact them. Reject unknown fields, unsupported nested objects and recognizable credential/token content; never echo submitted values in validation errors. The existing Express 1 MiB JSON transport limit remains, with stricter per-field validation for this operation.

`currentDraft` and feedback are forbidden for initial generation/regeneration. Rewrite uses the current edited text; it is not a saved draft lookup. Sanitization handles all user/CRM free text before provider submission, not only the first prompt. Restore only known local name placeholders and revalidate final text after restoration. Render as plain input/textarea text, never HTML.

## Quota Storage and Atomic Admission
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Table: `ai_generation_attempts`, added by the new migration `0018_ai_generation_quota.sql`. The integrated checkout already resolves the historical version collision with course catalog at 0012 and public staff registration at 0013; prior migration files are unchanged in this increment.

| Column | Constraint/purpose |
|---|---|
| `id` | UUID primary key generated server-side for the reservation |
| `org_id` | Required organization ID; existing organization foreign key |
| `user_id` | Required user ID; composite `(org_id,user_id)` foreign key to `users(org_id,id)` prevents cross-organization association |
| `accepted_at` | Required `timestamptz`, assigned from the database clock at admission |

Index `(org_id,user_id,accepted_at)` supports the rolling-window read; a separate `(accepted_at)` index supports bounded expiry cleanup across inactive users. No Lead ID, request payload, draft text, feedback, contact data, provider response or transcript is stored. Account/organization lifecycle can remove their own metadata via foreign-key policy; no historical business record is changed.

Admission transaction, within the remaining request deadline:

1. Acquire a transaction-scoped advisory lock derived from a stable namespaced organization/user key; bound lock/statement timeouts. Hash collisions only serialize extra users, never grant extra allowance.
2. Recheck current active session/role and Lead scope, then use one database `now` instant for expiry/count/admission decisions.
3. Remove that user's attempts with `accepted_at <= now - 60 minutes`; count rows newer than the cutoff. If count is ten, return 429 with reset/retry guidance without inserting or calling AI.
4. Insert a reservation below ten, commit and release the client before outbound provider work. A concurrent eleventh request must observe the committed reservation and fail admission.
5. Mark local dispatch before invoking the adapter. Release a reservation only when it is known no dispatch occurred, using a separate bounded cleanup transaction. After dispatch, provider errors, invalid output, timeout, user cancellation or connection loss do not refund it.

A process crash between reservation commit and dispatch can leave an uncertain charged attempt until its one-hour expiry; no prompt or provider-result persistence is introduced to recover/replay it. This conservative exception must be documented in operational tests. A new manual retry is a new attempt, not a replay of an earlier response. Mock mode uses the same admission rules but is development/test-only and uses synthetic data.

Return `limit=10`, remaining count and earliest active-attempt expiry as a quota snapshot. With no active attempts, `resetsAt=null`; on exhaustion, `Retry-After` is the rounded-up nonnegative seconds until the oldest attempt expires. Other concurrent requests can immediately change the snapshot; only the server transaction authorizes admission.

Expired rows are never counted. Prune on admission and on a bounded application maintenance interval, with an expiry index and batch limits so inactive users' obsolete metadata does not accumulate indefinitely. Stop maintenance on shutdown; no draft cleanup job exists because new drafts are never stored.

## Historical Data and Business Invariants
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Keep `email_drafts`, its constraints and historical audit rows intact; do not alter prior migration files. Retire its active F09 handlers and sidebar entry. No new F09 operation inserts subject/body into any table or app log. Quota is the only new persistent F09 data.

Generation, rewriting, local editing, copying and disposal do not mutate Leads, courses, intakes, appointments, tasks, interactions, stages, registrations or occupancy. The provider call never holds a transaction/row lock. Tests must inspect these invariants independently of validating the response schema.
