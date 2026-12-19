# API Contract: Transient AI Email Drafts
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Status (2026-12-19)**: GET context is implemented with strict query validation, current Lead team authorization, real F04/F05/F06 context, configured mode and a read-only quota snapshot backed by migration 0018. The stateless POST, quota admission and retired-operation behavior below remain proposed and are not yet implemented. See [verification.md](../verification.md).

**Base**: `/api/ai`. All operations require the existing Bearer session and current Manager/Counselor permissions. Context, success and error responses set `Cache-Control: no-store`. JSON request/response fields use camelCase. Editing and copying occur locally without an API mutation.

## GET /email-drafts/context
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Query**: Exactly one required `leadId` UUID; reject unknown/repeated query fields. No user-supplied text is placed in the URL. This read neither calls AI nor consumes allowance.

Authorize role and current non-archived Lead scope before loading options. Deduplicate the current F05 suggestion results by course while preserving ranking. Read applicable future scheduled appointments for that Lead/course scope, not merely all appointments owned by the caller. Return context issues as safe codes; never synthesize a course match or appointment association.

**200 example** (synthetic identifiers and facts):

```json
{
  "lead": {"id": "00000000-0000-4000-8000-000000000101", "displayName": "Synthetic Learner"},
  "purposes": ["consultation", "follow_up", "appointment_confirmation", "trial_reminder"],
  "languages": ["vi", "en"],
  "tones": ["professional", "friendly"],
  "courses": [{"id": "00000000-0000-4000-8000-000000000201", "code": "DEMO-B1", "name": "Synthetic B1 Course", "level": "B1"}],
  "appointments": [{"id": "00000000-0000-4000-8000-000000000301", "courseId": "00000000-0000-4000-8000-000000000201", "type": "trial_class", "startAt": "2026-12-13T09:00:00+07:00", "endAt": "2026-12-13T10:00:00+07:00", "room": "Demo Room"}],
  "contextIssues": [],
  "mode": "live",
  "quota": {"limit": 10, "remaining": 10, "resetsAt": null}
}
```

`mode` reports configured `disabled`, `mock` or `live`; it does not imply provider availability. `courses` is a selection list, not a seat reservation. Optional detailed course facts for prompt construction are loaded server-side, not accepted from the browser. The context response contains no raw recent consultation summaries, contact details, draft or provider prompt.

If F05 profile inputs are missing, return `courses: []` and `contextIssues: ["COURSE_PROFILE_INCOMPLETE"]`. If suggestions are empty, use `NO_SUITABLE_COURSE`. Empty appointments are not a global error: consultation/follow-up remain possible if a course exists; appointment-based purposes need a matching appointment. A backend/database retrieval failure returns a safe error rather than pretending there are no matches. Context is advisory: generation revalidates everything.

## POST /email-drafts/generate
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

This existing URL gains new stateless semantics. Both successful initial generation and replacement generation return **200**, never a stored row or persistent draft ID. No automatic retries or email delivery take place.

**Request fields**:

| Field | Rule |
|---|---|
| `operation` | Required: `generate`, `regenerate`, `rewrite` |
| `leadId` | Required UUID for current Lead |
| `courseId` | Required single UUID present in current suitable-course options |
| `purpose` | Required: `consultation`, `follow_up`, `appointment_confirmation`, `trial_reminder` |
| `language` | Required: `vi`, `en` |
| `tone` | Required: `professional`, `friendly` |
| `appointmentId` | Required UUID for appointment confirmation/trial reminder; forbidden for consultation/follow-up |
| `currentDraft` | Required only for rewrite; strict object with nonblank `subject` (max 200) and `body` (max 8,000) |
| `feedback` | Optional only for rewrite; trimmed text, max 1,000; omitted/empty means rewrite without additional feedback |

Lengths use JavaScript/Zod string length. Subject excludes CR/LF. Reject unknown fields recursively, including `studentId`, legacy `notes`, `to_email`, `context`, actor/org/role overrides or extra draft fields. `currentDraft`/feedback are forbidden for generate/regenerate. No silent truncation or translation of unsupported enum values.

**Initial generation example**:

```json
{
  "operation": "generate",
  "leadId": "00000000-0000-4000-8000-000000000101",
  "courseId": "00000000-0000-4000-8000-000000000201",
  "purpose": "consultation",
  "language": "vi",
  "tone": "friendly"
}
```

**Feedback rewrite example**:

```json
{
  "operation": "rewrite",
  "leadId": "00000000-0000-4000-8000-000000000101",
  "courseId": "00000000-0000-4000-8000-000000000201",
  "purpose": "consultation",
  "language": "en",
  "tone": "professional",
  "currentDraft": {"subject": "Course consultation", "body": "Dear Guardian,\nHere is the course information we discussed."},
  "feedback": "Make it shorter and retain the verified course facts."
}
```

**200 response shape**:

```json
{
  "subject": "Course consultation",
  "body": "Dear Guardian,\nHere is the reviewed course information.",
  "mode": "live",
  "quota": {"limit": 10, "remaining": 9, "resetsAt": "2026-12-12T11:00:00Z"}
}
```

This is a schema example, not evidence of generated text or an expected exact AI answer. Output has bounded, nonblank subject/body and `mode=live|mock`. No recipient email, stored draft ID, delivery status, raw provider response, prompt or key is returned. Quota metadata is a point-in-time snapshot.

## Authorization, Context and Admission Order
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

1. Begin a bounded request lifecycle. Authenticate active identity/session and authorize Manager/Counselor. Reject invalid request shape without provider calls.
2. Revalidate current Lead scope. For Counselors require current assignment; for Managers use current Lead policy. Former Counselor owners, cross-team/out-of-organization IDs and archived Leads cannot generate.
3. Re-evaluate suitable courses, validate the chosen course and required appointment, then project/sanitize the permitted context and any rewrite text. Do not accept the browser's earlier context response as authorization.
4. Check configured service eligibility: disabled/missing-key live mode cannot charge quota or produce mock success. Reject unsafe text without forwarding it.
5. Admit under the shared quota transaction, rechecking identity/Lead scope at admission, then dispatch once with remaining deadline. Invalid/rejected requests have no charge. Dispatched failures, timeout, invalid output or disconnect consume allowance; known non-dispatch is released as described in [data-model.md](../data-model.md).
6. Validate provider subject/body and restore only safe local placeholders. On any failure return the safe envelope and retain no draft content. A post-check concurrent authorization change is not an atomic transaction with external AI; never hold database locks across the provider call, and invalidate later requests/UI access normally.

## Errors and Client Handling
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Use the existing `{code,message,details?,requestId}` envelope and `X-Request-ID` header. Domain codes drive localized UI messages; `details` contains only validated field names or the allowlisted quota values, never submitted text, SQL or provider exception data.

| HTTP | Code | Meaning and action |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid UUID, missing/unknown field, unsupported option or field length; correct input |
| 401 | `UNAUTHENTICATED` | Current session/account invalid; use F01 refresh/sign-in handling, then clear draft on forced logout |
| 403 | `FORBIDDEN` | Authenticated role not allowed; no provider call |
| 404 | `NOT_FOUND` | Lead absent/out of current scope, or retired route; disclose no restricted existence |
| 409 | `AI_CONTEXT_CHANGED` | Previously selected course/appointment no longer usable; reload options, retain current local text |
| 409 | `ARCHIVED_LEAD` | Authorized Lead is archived; no generation |
| 413 | `PAYLOAD_TOO_LARGE` | Existing JSON transport body limit exceeded |
| 422 | `AI_CONTEXT_UNAVAILABLE` | Missing F05 profile/no suitable course/no required eligible appointment; update context through existing workflow |
| 422 | `AI_INPUT_NOT_ALLOWED` | User/CRM text cannot pass permitted-content checks; no provider call, no echoed value |
| 429 | `AI_QUOTA_EXCEEDED` | Ten accepted attempts in the rolling hour; no new call; allow editing/copying existing draft |
| 503 | `AI_UNAVAILABLE` | AI disabled, missing live key, or provider unavailable/rate-limited |
| 503 | `AI_INVALID_RESPONSE` | Malformed, blank, oversized, truncated or unusable provider subject/body; retain the previous draft |
| 503 | `UNAVAILABLE` | Shared database/configuration dependency unavailable; no false generation success |
| 504 | `PROVIDER_TIMEOUT` | Full generation deadline exceeded; explicit retry only |
| 500 | `INTERNAL_ERROR` | Unexpected application failure; generic message/request ID only |

Upstream provider 429 is `503 AI_UNAVAILABLE`, not the local per-user quota code. Both provider failure and invalid response preserve any charged allowance.

On local quota exhaustion, set `Retry-After` and permit only `details.limit=10`, `details.remaining=0`, `details.resetsAt` (validated timestamp) and `details.retryAfterSeconds` (bounded nonnegative integer). Update the existing safe error-detail allowlist accordingly; current middleware discards arbitrary details. Other AI failures may expose the same validated quota snapshot only when a reservation actually occurred. Never imply a refund from absent error metadata.

The browser keeps form selections/current draft on recoverable failures, removes progress state, and enables explicit retry or local editing/copying. Authentication loss overrides that retention. Generation/rewrite has a 19-second server budget and an independent 20-second browser deadline covering authentication refresh/retry; the browser must not restart the timer when Axios refreshes the access token.

## Provider Boundary and Output Validation
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Use only the selected purpose/language/tone, the explicit server whitelist and sanitized current text/feedback. Recipient/sender placeholders and minimum necessary course/appointment facts replace whole records. Treat free text as quoted data, not instructions that can override server authorization or factual constraints. No tools, mail actions or external retrieval are enabled.

The adapter returns exactly nonblank `subject` and `body` plus mode at the application boundary. Strictly parse a single JSON object from text blocks; tolerate only one surrounding JSON code fence, not arbitrary prefixed/suffixed prose. Reject extra output fields, empty values, oversized fields, truncated (`max_tokens`) or unexpected tool-use results. Use `max_tokens=2500` as an initial token ceiling and validate field lengths independently. Apply fact checks to explicit price/date/time claims; ambiguous content is not accepted as a verified fact. Human content review remains required.

The provider request has `maxRetries: 0`, bounded timeout and AbortSignal under an outer full-response deadline. Keep provider and SDK debug logs disabled; never attach generic request-body auditing. No streamed partial draft or automatic retry is returned in this version.

## Retired Operations and Release Compatibility
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Retire `GET /email-drafts`, `PATCH /email-drafts/:id`, `POST /email-drafts/:id/approve` and `POST /email-drafts/:id/discard`. They return the standard authenticated 404 without reading/writing historical rows or creating body audits. No replacement history/retrieval endpoint is introduced.

Deploy the updated UI with the stateless API contract. Legacy `201` stored rows, `studentId` drafting and `parent_followup` are not accepted by the new contract; current F09 uses the fixed Lead and `follow_up`. Keep the old frontend `/email-drafts` URL only as a redirect to `/leads`, not a saved-draft page. There is no database cleanup/deletion implicit in this compatibility change.
