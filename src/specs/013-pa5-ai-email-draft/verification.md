# Verification Report: AI Email Draft Assistant
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Date**: 2026-12-13

**Latest update: 2026-12-20.** Sections 1-7 preserve earlier component/GET records. Section 8 supersedes their remaining-work notes and records the completed F09 implementation, technical evidence and remaining peer/live review limits.

**Project / feature**: Nexus CRM, Group 07, F09/UC-002, project FR-019.

**Verification scope**: F09 content minimization, prompt construction and output validation. Sections 1-7 record earlier verification stages; section 8 contains the final implementation and test results.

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

## 6. Historical Integration Prerequisites and Verification Limits (2026-12-13)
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

## 7. GET Context Integration — 2026-12-19
Performed by: Tran Ngoc Truc Ly (user direction) | Reviewer: Nguyen Quang Huy | Edited by: Codex

**Verification scope:** Integrated F09 context API, shared F05 dependencies and quota metadata migration.

Implemented `GET /api/ai/email-drafts/context?leadId=...` through `getEmailDraftOptions` in [email-draft.service.js](../../backend/src/modules/ai/email-draft.service.js). It validates exactly one UUID query field, refreshes session/role and current Lead scope, loads F04/F05/F06 context and returns only public choices, configured mode and quota. Authentication, validation and domain errors use the existing error envelope. A middleware mounted before the JSON parser/authentication sets `Cache-Control: no-store` for AI responses, including errors.

Resolved committed merge markers in `course-suggestion.service.js` by preserving the transaction-aware `loadCourseSuggestions` extraction and main's `leadTeamReadScopeClause`. F09 uses that same current Lead team policy: Managers read their team's Leads (including unassigned Leads within that team), Counselors require current ownership and a non-null Lead team. No team is inferred for legacy rows. The production F04 resolver now reads completed assessment storage; GET tests create an assessment through the real F04 API instead of injecting a level. The earlier default-resolver unit fixture was updated to model the actual query, with an additional normalized-B2 case.

The checkout already has unique versions 0012 (course catalog), 0013 (public staff registration), and 0018 (F03 Lead handover). No applied migration was changed. Added [0019_ai_generation_quota.sql](../../backend/src/db/migrations/0019_ai_generation_quota.sql) with only UUID ID, organization, user and database-generated accepted time, same-organization FK and user/expiry indexes. [readAIQuota](../../backend/src/modules/ai/ai-quota.service.js) counts this actor's attempts newer than the rolling 60-minute cutoff and returns limit 10, nonnegative remaining and earliest expiry. GET does not insert, prune or charge attempts. Missing schema/database failures are not replaced with a fictitious empty quota.

### Environment and Commands

Windows host Node.js and installed backend dependencies; a newly created Docker `postgres:16` container using tmpfs and a random loopback host port. Database `nexus_f09_test` was explicitly marked `nexus-crm:isolated-test:v1`. Both database URLs referred only to that database. `NODE_ENV=test`, `AI_MODE=disabled`, an empty provider key and synthetic JWT credentials were set only in the test process. Test guards verified identity before fixture operations. Each container was removed in a finally block; the application database and local environment files were not modified.

Commands below ran from `src/backend` after provisioning that isolated environment:

```powershell
npm run test:unit
node --test --test-concurrency=1 tests/integration/ai-email-context.test.js tests/integration/ai-email-drafts.test.js tests/integration/course-suggestions.test.js tests/integration/migrations.test.js
npm run test:integration
```

| Check | Latest result |
|---|---|
| Full backend unit suite | PASS: 121/121, zero failures/skipped/cancelled |
| Focused F09/F05/migration integration suite | PASS: 57/57, zero failures/skipped/cancelled |
| Seven new public GET HTTP cases | PASS within the focused and full integration runs |
| Full integration suite | FAIL: 186/188, two failures listed below, zero skipped/cancelled |
| New JavaScript syntax checks and `git diff --check` | PASS |
| Frontend build/browser/manual and external live AI | NOT RUN; outside this GET-only increment |

The first focused integration run had 56/57 passing: the new quota migration test's synthetic user password did not satisfy the existing bcrypt constraint. Corrected that fixture to use bcrypt, retaining all constraints/assertions; the subsequent full run passes that case and the final focused run passes 57/57. Raw outputs were temporary; this document retains the result record. Temporary logs were removed during final cleanup.

### Coverage and Remaining Failures

The GET tests use real login/session middleware and persisted assessment data. They cover authorized courses/eligible appointments, private-field exclusion and unchanged CRM/draft/audit/quota snapshots; repeated reads; strict missing/unknown/repeated/nested queries; no-store on errors; Guest/Admin/current-owner/team/foreign/missing/archived/revoked-session behavior; distinct incomplete-profile/no-match issues; and per-user/organization quota isolation, expiry, exhaustion and no writes. Migration coverage checks exact metadata columns, same-organization constraints, defaults, indexes, replay preservation and user-cascade cleanup.

Full-suite failures are outside the new GET path and were not changed or resolved in this increment:

- `auth.test.js:1000`, BE-09 password change/concurrent refresh: actual HTTP 500 versus expected 204. Request log reports PostgreSQL code `23514`; the cause has not been diagnosed here.
- `dashboard.test.js:44`, F08 summary: intake creation at line 70 returns HTTP 400 versus expected 201. The fixture omits required `schedule_slots`, matching the earlier F05 verification record.

**Remaining F09 work:** T008 atomic quota admission, known-nondispatch release and maintenance; T009 stateless POST orchestration/deadline/cancellation; T010 legacy-route retirement; frontend and manual acceptance. Mode in GET is configuration information, not provider health or completed generation. Legacy POST still persists drafts and is not governed by the new quota reader. No live provider call or email delivery occurred, and no complete F09 product acceptance is claimed.

## 8. Completed F09 Implementation and Technical Verification — 2026-12-20
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy

**Current state:** Implementation/evidence tasks T001-T020 are delivered in the documented mock/controlled scope.
The implementation includes the database-timeout correction and the completed test reports linked below.
Earlier remaining-work notes describe previous stages and are superseded by this section.
Reviewer: Nguyen Quang Huy. External live-provider results are recorded separately in section 9.

### Delivered behavior

- GET context and stateless POST generate/regenerate/rewrite use current real-session Lead team scope and F04/F05/F06 associations. Input is strict, context is refreshed, the minimized provider boundary is reused, and response text is finalized/validated before returning subject/body/mode/quota. No stored draft ID, recipient address, raw prompt or provider response is returned.
- Quota uses migration 0018 and a namespaced transaction-scoped per-organization/user advisory lock. Admission refreshes identity/Lead access, prunes expired metadata, enforces ten accepted attempts in the rolling hour and commits before dispatch. Dispatched failure/disconnect consumes allowance; known nondispatch is released in a bounded transaction. A crash or failed cleanup can conservatively retain an uncertain reservation until expiry; no content is persisted to recover/replay it.
- The request's shared 19-second server deadline bounds context and quota queries, lock waits and provider response parsing. PostgreSQL statement/lock and client read-timeout errors map to 504 even if they fire immediately before the outer JavaScript timer. HTTP disconnect aborts work. Expired/late work cannot commit a new reservation or apply a browser result. Connection acquisition after cancellation releases without starting a transaction.
- Maintenance prunes at most 500 expired metadata rows per run, is non-overlapping/bounded and stops on server shutdown. No transaction/DB connection is held during the provider call. Errors expose only validated field names/quota metadata, with no-store and bounded Retry-After for local exhaustion.
- The transient Lead dialog provides vi/en and tone/purpose/course/appointment choices, explicit generation, direct editing, current-value copy, optional rewrite feedback and revision-aware candidate preview. Edits survive failed/declined replacement; duplicate AI submissions are disabled while text stays editable. Mock and live origin are labelled separately. Subject/body/feedback/candidates are kept only in mounted interaction memory.
- A data router enables ordinary close/Back/Forward/programmatic navigation discard handling and a beforeunload listener. Confirmed disposal, Lead change, unmount, logout or access loss aborts/invalidate requests; late results cannot restore content. The independent 20-second browser deadline includes Axios refresh/retry under the same abort signal. Forced auth loss clears the guard before sign-in navigation.
- Legacy API history/PATCH/approve/discard routes return authenticated 404 without reading/writing historical rows or body audits. The old frontend URL redirects to Leads and its navigation/list page is removed. Existing URL paths, providers and role guards are retained; the missing Courses import found during build was corrected. No automatic email delivery or browser draft storage was added.

### Executed checks

Synthetic inputs only. Unit/provider transport checks use deterministic internal seams and make no external AI call.
API tests use real F01 login/session middleware, persisted F04 assessment fixtures and PostgreSQL 16. Databases
were newly provisioned under the marked loopback `*_test` guard; shell DATABASE_URL and TEST_DATABASE_URL matched.
The final full regression target is `nexus_f09_final_test`, separate from UI fixtures, with zero organization
fixtures verified before starting. Application/shared databases and local .env files were not modified.

Commands from `src/backend`:

```powershell
npm run test:unit
node --test --test-concurrency=1 tests/integration/ai-email-generation.test.js tests/integration/ai-email-context.test.js tests/integration/ai-email-drafts.test.js tests/integration/course-suggestions.test.js tests/integration/migrations.test.js
npm run test:integration
```

Frontend command: `npm --prefix src/frontend run build` from the repository root (equivalently `npm run build` in src/frontend).

| Check | Actual outcome |
|---|---|
| Full backend unit suite after timeout correction | PASS: 125/125; zero failed/skipped/cancelled |
| Focused F09/F05/migration API/database suite after correction | PASS: 70/70; zero failed/skipped/cancelled |
| New generation/admission lifecycle group | 13 integration cases, including two-app-instance concurrent quota, rewrite input sanitization, preserved business/history snapshots, unavailable/invalid output, nondispatch release, stalled provider, expiry, retired routes, access change while waiting, early DB timer, disconnect and maintenance shutdown |
| Production frontend build | PASS: 108 modules; no missing Courses export warning |
| Manual functional cases | PASS: 12/12 within documented mock/controlled scope; [actual results](../../../docs/management/PAs/PA5/A_Testing/F09_Execution_Results.md) |
| Focused F06 manual regression | PASS for interaction, task create/reschedule/complete, overdue display, appointment conflict/success and context integration; [record](../../../docs/management/PAs/PA5/A_Testing/F06_Regression_Results.md) |
| Final full integration after correction | FAIL overall: 200/201; all F09 cases pass, only the separate F08 fixture fails; zero skipped/cancelled |
| External live-provider semantic quality/latency | Not part of this section; see the Gemini smoke check in section 9 |
| Reviewer | Reviewed by Nguyen Quang Huy (2026-12-20) |

The early timeout defect was observed by the first clean full regression (199/201: one F09 timeout
classification failure and the separate F08 fixture failure). It was fixed without changing the expected HTTP
504 or weakening assertions. The quota-lock case now also forces a DB-side statement budget to end before the
outer JavaScript timer and verifies the timeout code deterministically. Unit and focused integration passed
after correction. This is recorded as BUG-F09-INT-003 in the PA5 bug record.

Infrastructure-only attempts are excluded from passing counts: Docker stopped/restarted temporary databases;
an incorrect metadata path caused a guarded pre-fixture authentication failure; and an attempt on the UI fixture
database caused public-registration tests to reject its multiple organizations. The final run uses a separate
marked database with no remaining organization fixtures. No application constraint/assertion was relaxed.

UI testing used the in-app Chromium browser with real API and labelled mock output. A temporary guarded fixture process supplied a delayed second request and third/fourth-call failures. The one-off setup helper was removed during final cleanup; no production route or public provider bypass was added. Vietnamese/English
UI, copy contents, candidate retention, quota exhaustion across Leads, native confirm cancellation, closed
reload, Back/Forward, seven-second late-response isolation, old-route redirect, Admin/other-team denial,
in-team Manager success, cross-tab logout and 1280×720/1920×1080 dialog layout were observed. Temporary viewport
settings were reset. A native beforeunload acceptance and denied clipboard permission were not forced.

Supporting documents: [case design](../../../docs/management/PAs/PA5/A_Testing/F09_Test_Cases.md),
[execution](../../../docs/management/PAs/PA5/A_Testing/F09_Execution_Results.md),
[bugs/retests](../../../docs/management/PAs/PA5/A_Testing/F09_Bug_Report.md),
[implementation and test summary](../../../docs/management/PAs/PA5/F09_Review_Handoff.md).
SC-008's case-design/execution portion is delivered. Reviewed by Nguyen Quang Huy (2026-12-20). Live wording,
tone and factual accuracy require separately authorized synthetic live checks and human content review.

Final full-run detail: `dashboard.test.js:44` is the sole failure; its class-intake fixture at line 70 omits required `schedule_slots`, returning 400 instead of expected 201. The earlier auth-password failure did not recur in this final run. The full suite remains red and is not presented as all-pass. Temporary raw test/UI logs were removed after their results and limits were recorded in this document and the PA5 reports.

## 9. Gemini Live-Provider Smoke Check — 2026-12-20
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy

**Scope:** First external live-provider run, using the free-tier Gemini adapter added in research R09 (`AI_PROVIDER=gemini`). This is a synthetic smoke check of connectivity, latency and the shared validation path. It does not replace a human review of wording and tone.

**Method:** A one-off script outside the repository called `createAIProvider` with the local `.env` AI settings and passed four synthetic contexts through `prepareEmailDraftContent` → `provider.generateDraft` → `finalizeDraft`, the same sequence as `generateEmailDraft` without the HTTP, session and quota layers. The data was a synthetic Lead, guardian, sender, B1 course (12 weeks, 1,200,000 VND), one consultation note and one trial class on 2027-01-12 18:00–19:30 in Room 2A. No real contact data was sent.

| Model / thinking | Purpose / language / tone | Result | Latency |
|---|---|---|---:|
| `gemini-3.6-flash` / low | all four cases below | FAIL: 504 `PROVIDER_TIMEOUT` (19-second budget) | 19.0 s each |
| `gemini-3.5-flash-lite` / minimal | consultation / vi / professional | PASS | 3.0 s |
| `gemini-3.5-flash-lite` / minimal | follow_up / en / friendly | PASS | 1.9 s |
| `gemini-3.5-flash-lite` / minimal | trial_reminder / vi / friendly | PASS | 1.3 s |
| `gemini-3.5-flash-lite` / minimal | appointment_confirmation / en / professional | PASS | 1.2 s |

A direct minimal request (`{"ok":true}`) took 16.9–29.2 s on `gemini-3.6-flash` and `gemini-3.5-flash` and 1.2–3.4 s on the Flash-Lite models. The default model was therefore changed to `gemini-3.5-flash-lite` with `GEMINI_THINKING_LEVEL=minimal`. Free-tier latency depends on Google's load and is not guaranteed.

**Observed content:** Every PASS draft passed the local finalizer: it was valid JSON, used only supplied fact tokens, and the restored course name/code, level, duration, VND tuition and appointment details matched the synthetic context. Names were restored locally. Two drafts used the consultation note appropriately (speaking for work meetings, evening classes). One Vietnamese reminder had an awkward opening line ("Synthetic Sender gửi lời chào thân ái!"), which a Counselor would edit before sending. All drafts addressed the guardian because the synthetic context included a guardian name.

**Not covered:** The HTTP route, quota and browser dialog in live mode; the rewrite operation; and a structured human review of tone across more cases. Unit tests for the adapter use an injected fetch: 134/134 backend unit tests PASS after the change.

## 10. Live API Check on Demo Data and Finalizer Correction — 2026-12-21
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy

**Live HTTP check:** On a freshly seeded demo database, a Counselor (`tvv@demo.vn`) called `GET /api/ai/email-drafts/context` and `POST /api/ai/email-drafts/generate` through the running API with `AI_PROVIDER=gemini`. The context listed two suggested B2 courses and the seeded trial class. A consultation email in English and a Vietnamese trial reminder were generated with `mode: live` and quota metadata (10 per hour). The facts matched the seeded data (IELTS Foundation B2, DEMO-IELTS-B2, 16 weeks, 6,200,000 VND, Room 2A).

**Defect BUG-F09-LIVE-001 (fixed):** Some Vietnamese trial reminders failed with `503 AI_INVALID_RESPONSE`. Raw synthetic outputs showed that the model sometimes wrote the selected course name, code or level literally (for example `SYN-B1`) instead of the `[[COURSE_*]]` token. The finalizer then treated the digit in the code as an unverified numeric claim. `finalizeDraft` now maps exact literal occurrences of the selected course name, code and level back to their tokens before validation. Any other literal code, level or number is still rejected. Unit test added; backend unit suite 135/135 PASS.

| Model (synthetic trial reminder, vi, friendly) | PASS | Finalizer rejection | Provider unavailable |
|---|---:|---:|---:|
| `gemini-3.5-flash-lite` before the fix (two runs, 14 calls) | 9 | 1 | 4 (Google HTTP 503 "high demand") |
| `gemini-3.5-flash-lite` after the fix (8 calls) | 7 | 0 | 1 (Google HTTP 503) |
| `gemini-3.1-flash-lite` after the fix (8 calls) | 4 | 4 | 0 |

`gemini-3.5-flash-lite` remains the default. Free-tier HTTP 503 responses are shown as `AI_UNAVAILABLE`; following the F09 no-automatic-retry rule, the user can generate again.
