# Research: AI Email Draft Assistant
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Date**: 2026-12-12

**Status**: Design research from repository and installed dependency source; no application or live-provider acceptance results.

## R01 - Scope and backend task traceability
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Decision**: Use [spec.md](spec.md), project FR-019 and PA3 F09/UC-002 as the behavioral baseline. Trace provider work to BE-42, contextual drafting to BE-43, failure/content verification to BE-44, and the F09 frontend slice to BE-47. Keep historical dependency IDs unchanged.

**Evidence**: The active backend contract also assigns AI work to BE-42 through BE-44 in [API contract](../002-backend-api-contract/contracts/api.md). The original task descriptions and dependencies survive in the [PA4 source snapshot contract](../../../docs/management/PAs/PA4/E_Implementation/Source_Code/BACKEND_VIBECODE_CONTRACT.md) and [roadmap](../../../docs/management/PAs/PA4/E_Implementation/Source_Code/src/specs/ROADMAP.md). The constitution's active `docs/backend/REQUIREMENTS.md` path is absent.

**Rationale**: Recover actual identifiers without inventing a replacement task index. The snapshot's old role rules, ownership labels and completion states are historical; current PA3/PA4 feature decisions and Ly's PA5 assignment govern this work. The snapshot is not proof that dependencies have been accepted.

**Alternatives considered**: Inventing BE IDs, restoring the historical index as current, or applying the snapshot's Admin-wide AI permission would misrepresent the current baseline. None is included.

## R02 - Stateless draft and legacy compatibility
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Decision**: Retain `POST /api/ai/email-drafts/generate` as a stateless operation, add a scoped context-read endpoint, and use the same generation endpoint for initial generation, regeneration and feedback-based rewriting. Remove legacy list/PATCH/approve/discard route handlers from active F09; the normal 404 envelope applies. Preserve the `email_drafts` table and historical rows. Store editable text only in the mounted drafting component.

**Evidence**: [ai.routes.js](../../backend/src/modules/ai/ai.routes.js) currently persists subject/body, lists stored rows, and audits request bodies via [audit.js](../../backend/src/middleware/audit.js). [pages.jsx](../../frontend/src/pages/pages.jsx) currently exports a draft-list page.

**Rationale**: FR-019 excludes saved drafts and history. Omitting new inserts alone would leave retrieval and audit persistence available.

**Alternatives considered**: Dropping the table loses historical data; hiding the menu alone leaves API retrieval enabled; preserving request-body audit would retain edited text. No historical-data deletion is planned.

## R03 - User-approved options and quota policy
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Decision**: Initial tones are `professional` and `friendly`; languages are `vi` and `en`. Optional rewrite feedback can request further wording changes. Limit accepted generation attempts to 10 per user in a rolling 60-minute window across Leads, tabs and server processes. A dispatched failed/timed-out request consumes its allowance. Validation, authorization, disabled-service rejection, local editing and copy consume none.

**Evidence**: Ly explicitly approved the two tones and counting dispatched failures/timeouts before authorizing these five design files on 2026-12-12. Rolling-window behavior was identified as a design default in the committed specification.

**Rationale**: A shared quota cannot be bypassed through another tab or worker. Failed external work must not become an unlimited retry path.

**Alternatives considered**: An in-memory counter resets on restart and differs between workers; a fixed hourly boundary permits bursts across adjacent hours; charging input errors conflicts with the approved policy.

## R04 - Durable quota without retained draft content
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Decision**: Plan an additive `ai_generation_attempts` table containing only an attempt ID, organization, user and reservation time. Serialize reservations by an organization/user advisory transaction lock, prune expired rows for that user, count the last hour and insert only below ten. Commit before outbound AI work; do not hold a database connection through the provider call. Proactively prune expired metadata on a bounded maintenance interval as well as on reservation.

**Rationale**: PostgreSQL already exists and gives a single quota across workers. Metadata is not draft history. A reservation proven not to have been dispatched is released; dispatched or uncertain attempts are not automatically refunded. A crash between committed reservation and outbound dispatch can conservatively consume an allowance until expiry; this is a documented failure limit rather than an exactly-once claim.

**Alternatives considered**: Redis adds a new dependency; recording prompts or response text is unnecessary; holding a database lock during generation harms unrelated CRM work.

## R05 - Context minimization and output quality
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Decision**: Reuse F03 current Lead policy, F05 suitable-course results and F06 appointment facts. Explicitly select fields rather than loading `l.*`. Deduplicate F05 course IDs, retain source ranking, and reject absent profile/suggestions. Appointment-based purposes require a future scheduled matching appointment; trial reminder requires `trial_class`. Use up to three recent `call`, `meeting` or `note` summaries, each capped at 500 characters, after sanitization.

**Rationale**: F05 already defines suitability. F09 must not silently substitute catalog search when suitability cannot be established. F06's organization-wide appointments endpoint is scoped by appointment owner, so it cannot substitute for a Lead-context association check.

**Decision**: The provider sees generic recipient/sender placeholders, selected course facts, relevant schedule facts, options, sanitized summaries and, for rewrite only, sanitized current text/feedback. It receives no raw IDs, contact fields, date of birth, credentials, whole Lead records or audit histories. Replace known Lead/guardian/staff names and known contacts in free text with safe placeholders; reject recognizable credentials/tokens or content that cannot be safely handled. Keep placeholder restoration within the authorized request. Do not log raw content or attach generic body-audit middleware to F09.

**Quality boundary**: Prompt data is untrusted content, never higher-priority instructions. Require strict bounded subject/body output, reject truncation and invalid structure, and check explicit price/date/time claims against supplied facts. Pattern checks cannot prove absence of every possible secret or hallucination; use adversarial synthetic tests and human content review. Do not claim complete prompt-injection prevention or factual verification from schema validation alone.

**Content implementation**: Use a static system policy plus one JSON user-data message, with only the selected facts and minimized text. Name bindings remain local. The provider references explicit fact tokens for course identity, duration/tuition and appointment details; local restoration renders VND units and Asia/Ho_Chi_Minh dates/times, then reapplies field limits. Bare numeric claims and common unsupported verbal claims are rejected rather than guessed or corrected. Correct literal facts that do not follow the token protocol may also be rejected. Prompt-field text, including CRM summaries and rewrite feedback, cannot create authoritative facts. This is a conservative protocol and pattern boundary, not a semantic proof; unknown names, obfuscated secrets and paraphrased claims still require human review. The labelled mock fixture uses fixed tokens without reading the prompt and follows the same finalizer.

**Alternatives considered**: Sending all notes or current draft text unchanged can disclose unnecessary information. Sending nothing but a purpose cannot meet contextual-email requirements. Adding an external sanitizer creates another data transfer and is excluded.

## R06 - Provider mode, timeout and logging
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Decision**: Add `AI_MODE=disabled|mock|live`, default `disabled`; production rejects `mock`. Missing live credentials return AI unavailable while CRM remains running. Retain Anthropic and the configured model; never probe the provider in this documentation step. Mock uses synthetic fixtures only and is labelled in every response.

**Evidence**: Installed Anthropic SDK 0.40.1 supports per-call `timeout`, `maxRetries` and `signal`. Its source defaults to two retries and a 600,000 ms timeout; its fetch timer ends before JSON-body parsing finishes. Setting a fetch timeout alone is insufficient. Source inspected: `src/backend/node_modules/@anthropic-ai/sdk/core.mjs`, `core.d.ts`, and `resources/messages/messages.d.ts`. These installed-source references are local research evidence, not submission dependencies.

**Decision**: Use one outer request deadline, `maxRetries: 0`, an AbortController and a timeout bounded by remaining budget. Include context reads, quota reservation, response-body consumption and validation. Set a 19-second server budget and a 20-second browser deadline; no automatic generation retry. Bound database lock/statement waits and pool acquisition, check the deadline before dispatch, abort outbound work on expiry/disconnect, and ignore late completion. A controlled stalled-body case must verify the full response deadline. Slow networks can prevent delivery of an error, so the browser timer independently restores controls.

**Logging decision**: Installed SDK `DEBUG=true` can print request options and parsed response data. Live-mode configuration must reject that setting, and tests capture stdout/stderr to detect content leakage. Keep operational logs limited to the existing safe logger fields.

## R07 - Navigation and replacement safety
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Decision**: Add a dedicated Lead drafting dialog with interaction/request tokens, an edit revision counter and Axios AbortSignal support. A valid new result remains a temporary candidate until replacement is accepted. Compare against the latest edit revision so typing while a request is pending is not silently lost.

**Evidence**: Current [main.jsx](../../frontend/src/main.jsx) uses `BrowserRouter`. Installed React Router DOM 6.30.6 requires a data router for `useBlocker`; using it under the existing root would throw. Axios already supports AbortSignal. The existing [CourseSuggestions.jsx](../../frontend/src/components/CourseSuggestions.jsx) demonstrates ignoring stale requests.

**Decision**: Plan the minimal root conversion to `createBrowserRouter`/`RouterProvider` while preserving route paths, guards and context providers, then use `useBlocker` for in-app navigation and a separate `beforeunload` listener for document unload. Test links, Back/Forward, programmatic navigation and redirects. Forced authentication loss clears text, invalidates requests and bypasses discard blockers; user-initiated logout can confirm disposal before calling logout.

**Alternatives considered**: Link-click interception misses Back/Forward and programmatic navigation; `beforeunload` alone misses SPA navigation. Browser-native unload warning text and availability cannot be guaranteed by application code.

## R08 - Environment and workflow constraints
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Decision**: Record integration verification as blocked until the shared migration-number conflict is resolved: both `0012_course_catalog_intakes.sql` and `0012_public_staff_registration.sql` exist, while [migration-runner.js](../../backend/src/db/migration-runner.js) rejects duplicate versions. Do not renumber already-applied migrations or edit teammate history in this design task. Coordinate the resolution with integration owners before database setup.

**Workflow adaptation**: No `bash`/`sh` command or checked Git Bash installation was available. Use the installed local plan template directly; there are no template override/preset directories and no `src/.specify/extensions.yml` hooks. The setup script also persists local feature-selection state outside the five authorized files, so that script and pointer writes are omitted. Select `specs/013-pa5-ai-email-draft` explicitly in later workflow steps. Research was read-only; no application tests, migrations, paid calls or source changes were performed.

## R09 - Free-tier live provider (Gemini)
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy

**Decision (2026-12-20)**: Add `AI_PROVIDER=anthropic|gemini` because the team has no paid Anthropic key. `gemini` calls the Gemini Developer API REST `POST /v1beta/models/{model}:generateContent` with the Google AI Studio key in the `x-goog-api-key` header. The default model is `gemini-3.5-flash-lite`; `AI_MODEL` can select another free-tier text model. On 2026-12-20 a minimal free-tier request took 1.2–3.4 s on `gemini-3.5-flash-lite` and `gemini-3.1-flash-lite` but 17–29 s on `gemini-3.6-flash` and `gemini-3.5-flash`, which exceeds the 19-second F09 budget, so the faster Flash-Lite model is the default. `anthropic` stays the default when `AI_PROVIDER` is absent, so the existing behavior and tests do not change.

**Mapping**: `system` becomes `systemInstruction`, the user message becomes `contents`, and `generationConfig` sets `maxOutputTokens` (the same 2,500 cap), `responseMimeType: application/json`, one candidate and `thinkingConfig.thinkingLevel` (default `minimal`, configurable through `GEMINI_THINKING_LEVEL`, `off` omits it). The response is normalized into the Message shape that `parseEmailDraftMessage` already validates: thought parts are dropped, any non-text part is rejected, and only `finishReason: STOP` counts as complete. The minimization, token finalizer, quota and deadline rules are unchanged and apply to both providers.

**Errors**: HTTP errors (including 429 quota), network failures and non-JSON bodies map to `503 AI_UNAVAILABLE`; incomplete, blocked or malformed answers map to `503 AI_INVALID_RESPONSE`; the shared deadline maps to `504 PROVIDER_TIMEOUT`. No retry is made, redirects are refused, model names are validated before building the URL, and errors carry no request, response body or key.

**Constraint**: On the Gemini free tier, Google may use submitted content to improve its products, and requests per minute/day are limited per project. Live checks therefore use synthetic data only, as for every other F09 test.

**Sources**: Gemini API models, pricing (free-tier availability), rate limits and `generateContent` reference at `aistudio.google.com/docs`, read on 2026-12-20.
