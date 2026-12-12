# Verification Report: AI Email Draft Assistant
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Date**: 2026-12-13

**Project / feature**: Nexus CRM, Group 07, F09/UC-002, project FR-019.

**Source reference**: Branch `trucly/pa5`, HEAD `0f32078`, with the working-tree content minimization/prompt/output-validation changes under verification. Reviewer attribution identifies the assigned reviewer.

## 1. Objectives and Scope
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Verify the F09 backend foundation: strict input/output schemas, explicit disabled/mock/live modes, deterministic provider substitution, safe response extraction, deadline/cancellation behavior, confidential error handling, Lead/course/appointment context logic and the minimized prompt/local output-validation boundary. Run the complete backend unit suite as a regression check.

The components under verification are [email-draft.schema.js](../../backend/src/modules/ai/email-draft.schema.js), [ai-provider.js](../../backend/src/modules/ai/ai-provider.js), [email-content.js](../../backend/src/modules/ai/email-content.js), [email-context.service.js](../../backend/src/modules/ai/email-context.service.js), the shared read primitive in [course-suggestion.service.js](../../backend/src/modules/crm/course-suggestion.service.js), configuration, [ai-email.test.js](../../backend/tests/unit/ai-email.test.js) and [ai-email-context.test.js](../../backend/tests/unit/ai-email-context.test.js). The provider exposes raw Message access internally and `generateDraft` for validated subject/body/mode. These components are not yet connected to the active legacy API or browser drafting flow.

## 2. Environment and Method
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Component | Configuration |
|---|---|
| Host | Windows, PowerShell |
| Runtime | Node.js v26.13.1; existing project dependencies |
| Test runner | Node built-in test runner through existing backend scripts |
| Data | Synthetic identities, prompts, text and credentials only |
| Provider transport | Injected fake clients and actual Anthropic SDK with in-memory fetch/Response |
| Database target for unit configuration | Unusable loopback unit-test URL; no shared database data queried or mutated |
| Working directory | `D:/IntroSE/Nexus_CRM/src/backend` |

Requirements and acceptance scenarios are taken from [spec.md](spec.md), [data-model.md](data-model.md) and the [API contract](contracts/ai-email-api.md). The method combines valid/invalid input partitions, exact-boundary checks, synthetic provider failures, controlled time budgets, payload/log inspection and backend regression. Production code retains the existing stack; no dependency installation or actual environment-file edit is included.

The mode label `live` in an injected-transport unit test identifies the adapter branch under test. It does not indicate an external provider request. Mock responses are fixed labelled synthetic examples, not evidence of personalized email quality.

## 3. Coverage
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Area | Cases | Validated behavior |
|---|---:|---|
| Request/output schemas | 18 | Operations, four purposes, vi/en, two tones, UUID shapes, appointment requirements, rewrite-only fields, strict nested objects and safe public error envelopes |
| Provider modes/configuration | 11 | Disabled default, production mock rejection, missing key/model, lazy client reuse, immutable configuration, labelled mock, safe SDK errors and debug logging guards |
| Response/deadline handling | 14 | Strict JSON/text extraction, output boundaries, token cap, no tools/stream/retry overrides, full response-body timeout, cancellation, shared absolute deadline and late-result isolation |
| Lead authorization/projection logic | 11 | Invalid trusted identity, active-session query boundary, refreshed role/team, current-owner policy, Manager unassigned policy, scope-hiding 404, archived conflict, named projection, absent guardian and DB failure propagation; synthetic query results only |
| Course/appointment/consultation context logic | 18 | F05 compatibility, seven missing-profile combinations, stable course deduplication, zero tuition/full capacity, public/private projection, bounded consultation text, purpose-specific appointment selection, stale choices, dependency failures and shared selection for all operations; synthetic query results only |
| Content minimization/prompt/output validation | 26 | Payload whitelist, all purpose/language/tone options, CRM/manual draft/feedback minimization, credentials/invisible text, literal name matching/collisions, contacts/IDs/links, fact tokens, appointment midnight boundaries, field expansion, disposal, mock checks and actual SDK in-memory serialization/log inspection |
| Other backend unit regression | 22 | Auth/configuration, course rules, date parsing, error details, test guard, health/readiness and runtime lifecycle |

Subject/body validation preserves manual whitespace and body line breaks, rejects blank text and CR/LF in subject, and enforces 200/8,000 UTF-16-unit limits. Feedback is optional for rewrite, trimmed and limited to 1,000 units. Unknown identity/context fields, legacy payload fields and extra provider output fields are rejected. Shape validation does not establish current authorization or resource associations.

Response extraction accepts a single JSON object assembled from text blocks, optionally enclosed by one JSON code fence. It rejects surrounding prose, multiple documents, unrequested block types, incomplete output, empty/oversized fields and more than 65,536 raw text units. Only validated subject/body and mode leave the draft-generation boundary.

Deadline handling uses an absolute monotonic deadline capped at 19 seconds, zero SDK retries and an AbortController. `withAIDeadline` is available for the authorized service to cover context reads, quota admission and generation under the same budget. Tests use shortened controlled budgets to exercise expiration, stalled response-body consumption and non-cooperating promises without real provider waits. External abort listeners/timers are cleaned up, expired requests do not dispatch, and late completion cannot replace a rejected result or invalidate a separate request.

Errors distinguish `503 AI_UNAVAILABLE`, `503 AI_INVALID_RESPONSE` and `504 PROVIDER_TIMEOUT`. Client cancellation yields a safe unavailable result unless the abort represents a deadline. Raw SDK exceptions, user payloads and credentials are not attached as causes or exposed in public errors. Configured/runtime SDK DEBUG=true blocks live dispatch.

Lead context reads bind the current active user to the authenticated organization and unrevoked, unexpired session. Role/team are refreshed from PostgreSQL rather than copied from earlier middleware claims. The existing Lead read policy excludes Admin, permits Manager own/team/unassigned access and limits Counselors to current ownership. Missing/inaccessible Leads return 404; an authorized archived Lead returns `409 ARCHIVED_LEAD`. Named fields produce a public `{id, displayName}` summary, request-local learner/guardian/sender names and a private email/phone list used solely for local redaction. The internal actor/personalization/privateContacts object must not be serialized as a response or provider prompt.

The unit tests use scripted query results; they do not establish actual SQL filtering or session behavior in PostgreSQL. Eleven cases in [ai-email-drafts.test.js](../../backend/tests/integration/ai-email-drafts.test.js) use real production login/session middleware and the context service, without adding a test route to the application. They cover current ownership, Manager scope, foreign/missing Leads, Admin, assignment history, archived scope hiding, revoked/expired sessions, disabled accounts, refreshed role/team and organization binding. These integration cases have not executed. Public-route authorization and zero-provider-dispatch assertions remain part of API orchestration verification.

Course context reuses `loadCourseSuggestions` within the authorized read-only transaction, preserving F05 profile validation, normalized/legacy course-interest handling, ranking, result shape and full-capacity candidates. The existing public F05 wrapper retains validation/role checks before opening its transaction. Courses are deduplicated in ranked order; an internal `hasAvailableIntake` flag records whether any suggested intake has remaining seats and does not reserve or promise availability. Missing profile returns `COURSE_PROFILE_INCOMPLETE`; empty suggestions return `NO_SUITABLE_COURSE`. Dependency failures propagate instead of appearing as empty matches.

Appointment reads require the current organization, Lead and a suitable course, future database-clock start, scheduled status, positive interval, placement/trial type and nonblank bounded room. They do not restrict appointments to the current caller as owner. Selected context also checks course, future start and purpose: confirmation permits placement/trial; a trial reminder permits trial only. With no eligible required appointment, selection returns `422 AI_CONTEXT_UNAVAILABLE`; an ID absent from otherwise eligible choices returns `409 AI_CONTEXT_CHANGED`. Consultation/follow-up require no appointment. Public options exclude private names, contacts, consultation summaries, tuition, intake availability and provider payloads.

Recent context reads only the three latest permitted call/meeting/note activities ordered by occurred_at DESC and id DESC. SQL bounds each summary to 500 characters; local projection further limits it to 500 UTF-16 units, removes control characters and avoids a dangling high surrogate. These summaries remain untrusted internal text; the content boundary separately minimizes them before provider use.

Seven additional service integration cases cover F05 equivalence/deduplication, missing/empty profile context, appointment scope/eligibility, changed associations, consultation ordering/bounds, full-context authorization and read-only CRM/draft/audit snapshots. The file now contains 18 integration cases, all NOT RUN. Positive-path context fixtures inject a synthetic B2 result through the existing server-only resolver seam; real login and scope checks remain active. The production [F04 resolver](../../backend/src/modules/crm/assessed-level.js) currently returns null. No suitable-course generation is established against actual F04 storage, and no assessed level is inferred or added by this change.

`prepareEmailDraftContent` constructs a frozen provider request from an explicit whitelist: operation/purpose/language/tone, safe salutation tokens, one selected course, the required selected appointment, at most three minimized summaries and rewrite-only current draft/feedback. It never serializes the internal context. Known names become local placeholders; known and recognizable emails/phones, UUIDs and links are removed from free text. Recognizable credential/token/private-key syntax, labelled birth dates, invisible control text and caller-supplied reserved placeholders return `422 AI_INPUT_NOT_ALLOWED`. NFKC checks cover tested full-width credential and Unicode phone forms. Summary length is bounded again after replacement; over-limit user text after expansion is rejected instead of silently truncated.

The static system policy treats all JSON text as data. Explicit fact tokens supply selected course name/code/level, weeks/VND tuition and appointment date/start/end/room/timezone. `finalizeDraft` rejects unknown/inapplicable tokens, literal numeric claims, tested verbal price/date/time or commitment patterns, private literal names/contacts, IDs/URLs, credentials and HTML-like tags. Course identity is required in the body; appointment emails require the verified details block or all individual date/time/room/timezone tokens. Local restoration uses Asia/Ho_Chi_Minh and preserves both dates across midnight; the strict subject/body schema runs again afterward. Errors expose fixed codes without submitted/provider text or causes. `dispose` clears local restoration maps and prevents later finalization; this is lifecycle cleanup, not a guarantee of immediate physical memory erasure.

The token protocol intentionally rejects even correct bare numeric facts that are not expressed through the supplied tokens, and may reject ambiguous numeric structured labels or ordinary wording matching a rule. Pattern tests cannot identify every unknown person, secret encoding, paraphrased price/date/time claim, contradictory context, invented room or semantic promise. Source catalog labels are treated as selected data, not independently verified business claims. Language/tone/purpose quality and the complete email meaning still need human review. These tests establish conservative handling of the documented examples, not complete PII detection, prompt-injection prevention or factual verification.

Mock output remains a fixed, labelled synthetic template, now containing safe local name/course/appointment tokens so it passes the same finalizer. It does not read prompt text or call an SDK and does not prove requested-language quality. Controlled live-mode SDK tests serialize only minimized content through an in-memory fetch/Response; log inspection verifies tested failures do not log sentinel contact/name/key/provider-text values. No external provider or email delivery is used. The read-only integration case includes the full selected-context-to-minimizer projection but remains NOT RUN.

## 4. Execution Results
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Focused F09 command:

```powershell
$env:NODE_ENV = 'test'; $env:DATABASE_URL = 'postgres://unit:synthetic@127.0.0.1:9/nexus_unit_test'; $env:JWT_SECRET = 'synthetic-test-secret-at-least-32-characters'; $env:ANTHROPIC_API_KEY = ''; node --test tests/unit/ai-email.test.js tests/unit/ai-email-context.test.js
```

| Date | Command | Result | Actual outcome |
|---|---|---|---|
| 2026-12-13 | Focused F09 command above | PASS | 98 tests, 98 pass, 0 fail/skipped/cancelled; exit 0 |
| 2026-12-13 | `npm run test:unit` | PASS | 120 tests, 120 pass, 0 fail/skipped/cancelled; exit 0 |
| 2026-12-13 | `node --check src/modules/ai/ai-provider.js` | PASS | JavaScript syntax valid |
| 2026-12-13 | `node --check src/modules/ai/email-content.js` | PASS | JavaScript syntax valid |
| 2026-12-13 | `node --check tests/unit/ai-email.test.js` | PASS | JavaScript syntax valid |
| 2026-12-13 | `node --check src/modules/ai/email-context.service.js` | PASS | JavaScript syntax valid |
| 2026-12-13 | `node --check src/modules/crm/course-suggestion.service.js` | PASS | JavaScript syntax valid |
| 2026-12-13 | `node --check tests/unit/ai-email-context.test.js` | PASS | JavaScript syntax valid |
| 2026-12-13 | `node --check tests/integration/ai-email-drafts.test.js` | PASS | JavaScript syntax valid; database behavior not executed |
| 2026-12-13 | `npm run test:integration` | BLOCKED | Exit 1 at environment guard: TEST_DATABASE_URL absent; no test cases or fixture mutations executed |
| 2026-12-13 | `git diff --check` | PASS | No tracked diff whitespace errors; new files also inspected |

No assertion is skipped to obtain the current unit result. F09 has 98 automated unit cases; these are distinct from executed manual PA5 cases. The final manual suite and its content-accuracy review are separate acceptance evidence.

## 5. Defect Record
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Field | BUG-RUNTIME-001 |
|---|---|
| Description | Process shutdown test used a POSIX-style termination expectation on Windows |
| Location | [runtime.test.js](../../backend/tests/unit/runtime.test.js) and its Windows-only [test preload](../../backend/tests/helpers/windows-shutdown-signal.js) |
| Severity | Medium - unit-test portability; not evidence of failure of the application's shutdown function |
| Reproduction | Start the server child on Windows with synthetic configuration, wait for server_started, then call child.kill('SIGTERM') while expecting graceful handler execution |
| Expected | Registered shutdown handler closes resources, logs server_stopped and exits with code 0 |
| Observed | Windows force-terminates the child; exit code is null and the expected shutdown log is absent |
| Recorded failing runs | 2026-12-12 backend unit runs: 39/40 and 50/51 pass, with this same failing test |
| Correction | On Windows, an explicit test-only IPC preload invokes the actual CLI's registered SIGTERM handler. POSIX retains real child.kill('SIGTERM'). The application source is unchanged. |
| Retest | Runtime subset: 8/8 pass; current backend unit suite: 120/120 pass on Windows |
| Status | Verified on Windows, 2026-12-13; native POSIX execution not performed in this environment |

Windows termination semantics are documented by [Node.js ChildProcess.kill](https://nodejs.org/api/child_process.html#subprocesskillsignal). The Windows test validates application-handler execution in a real server process; it does not claim native POSIX SIGTERM delivery on Windows. Exit-code, signal-state and server_stopped assertions remain active.

Invalid provider responses, timeout and cancellation cases in the F09 unit suite are intentional negative tests with expected error outcomes. Their passing assertions do not indicate successful email generation. No live-provider content defect assessment is claimed.

## 6. Integration Prerequisites and Verification Limits
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Verification scope | Status / condition |
|---|---|
| Unit schemas/provider/response/deadline/Lead context logic | PASS within the automated synthetic scope above |
| Database migrations and integration | NOT RUN; migration files contain duplicate version 0012 and a dedicated marked test DB has not been verified |
| Authorized Lead context | Eleven real-session service integration cases present, NOT RUN; production API integration acceptance not performed |
| Course/appointment/consultation context | Eighteen unit cases PASS; seven additional real-session integration cases NOT RUN; production API integration acceptance not performed |
| Content minimization/prompt/local output boundary | Twenty-six unit cases PASS; public API integration and live-provider semantic quality NOT RUN |
| Actual assessed-level dependency | F04 resolver returns null; positive context fixtures use synthetic B2; production incomplete-profile behavior retained |
| Quota persistence/concurrency | Integration acceptance not performed; no new quota migration or database write in this change |
| Frontend build/browser/manual acceptance | NOT RUN for this backend-only change |
| External live-provider quality/latency | NOT RUN; all SDK transport examples are synthetic/in-memory |
| Full F09 product acceptance | Not established by these unit results |

The duplicate migrations are `0012_course_catalog_intakes.sql` and `0012_public_staff_registration.sql`; [migration-runner.js](../../backend/src/db/migration-runner.js) rejects duplicate version prefixes. A history-safe integration resolution and an isolated marked loopback test DB are required for database acceptance. Historical migrations, shared records, stored drafts, source snapshots and local secrets are preserved.

The public API must use the shared deadline around context/quota work, pass only `providerRequest` and the same deadlineAt/signal to `generateDraft`, remove mode metadata before passing subject/body to `finalizeDraft`, and call `dispose` in finally. Unit coverage of these helpers does not certify the final API/browser 20-second outcome. Public API minimization/validation, per-user quota, transient browser disposal and manual/live content validation require their respective acceptance checks. [tasks.md](tasks.md) tracks those implementation and delivery criteria.
