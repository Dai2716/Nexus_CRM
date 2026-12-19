# Tasks: AI Email Draft Assistant
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Feature**: `013-pa5-ai-email-draft` | **Date**: 2026-12-12 | **Branch at creation**: `trucly/pa5`

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [API contract](contracts/ai-email-api.md) and [quickstart.md](quickstart.md).

**Status (2026-12-19)**: T001 prerequisites are verified on the integrated checkout. T002-T004 and T007 retain their component completion. The GET context part of T009 is implemented, including real F04/F05/F06 context, current Lead team scope, no-store responses and a read-only quota snapshot. Migration 0018 and quota reads are present; quota admission/concurrency, stateless POST orchestration and frontend work remain open. T005-T006 have executed service/GET integration coverage but remain open for generation/rewrite acceptance. See the dated update in [verification.md](verification.md); older validation paragraphs below describe their original component checks. Nguyen Quang Huy is the assigned reviewer.

**Delivery constraints**: Inspect and reuse existing code, preserve historical data and keep changes within the agreed feature scope. Resolve unclear business rules before implementing them. Live-provider calls require explicit authorization. Historical BE IDs/dependencies provide traceability, not proof of prerequisite completion. Commits, pushes and external handoffs are controlled delivery actions.

## Format and Execution Rules
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Task lines use `- [ ] Tnnn [P?] [USn?] Description with exact repository-relative file paths`. `[P]` means different-file work may overlap once its prerequisites are complete; it is not an instruction to spawn agents. Shared foundations and final evidence tasks have no story label. Story labels match US1-US3 in the specification; shared safeguards also cover later stories.

Paths below describe future work, not files created by this step. Each task includes dependencies, acceptance references and a completion condition. Add relevant focused tests with the behavior they check; T011 is the integrated backend coverage/verification checkpoint, not permission to defer all testing. Mark a task complete only with actual checks and evidence. Do not invent Pass counts or treat a blocked environment as success.

## Phase 1 - Setup and Integration Prerequisites
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Goal**: Confirm a safe execution environment and identify the shared migration dependency without changing teammate history.

- [x] T001 Verify the integrated migration history in `src/backend/src/db/migrations/` and the isolated test-database gate; record the resolution of the historical duplicate-0012 blocker in `src/specs/013-pa5-ai-email-draft/verification.md`.

  **Dependencies**: None. Ly coordinates the required resolution through the group's agreed process; do not renumber applied files, change checksums, reset data or send messages automatically. T001 may be recorded as blocked until integration owners supply a history-safe resolution.

  **Done when**: Evidence identifies the tested integrated commit, a unique migration sequence and a dedicated loopback `*_test` database with marker `nexus-crm:isolated-test:v1`. Verify `DATABASE_URL` is absent or identical to `TEST_DATABASE_URL` before fixture operations, without printing credentials. A blocker entry alone does not complete T001. This is the database gate for T008, T011 and T019 (SC-008).

  **2026-12-19 validation**: Base `d1bd74d` plus the documented working-tree changes. The checkout already contains `0012_course_catalog_intakes.sql` and `0013_public_staff_registration.sql`; no prior migration was edited. New 0018 is additive. Tests ran on a newly created PostgreSQL 16 container, loopback ephemeral port, `nexus_f09_test`, the required database marker and identical database URLs. Container cleanup runs in finally. See verification section 7 for commands/results.

## Phase 2 - Shared Foundation
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Goal**: Establish bounded schemas and a provider adapter testable with synthetic inputs before publishing the new F09 routes. These tasks can use unit fixtures while the database gate is blocked; database acceptance still requires T001.

- [x] T002 Define strict request/output schemas in `src/backend/src/modules/ai/email-draft.schema.js` and focused boundary checks in `src/backend/tests/unit/ai-email.test.js` using the constraints in `src/specs/013-pa5-ai-email-draft/data-model.md` and `src/specs/013-pa5-ai-email-draft/contracts/ai-email-api.md`.

  **Dependencies**: Approved design documents. **Acceptance**: AC-102, AC-104, AC-105, AC-202, AC-203; F09-FR-003/007/009.

  **Constraints**: `operation`: "`generate`, `regenerate`, `rewrite`"; `leadId`, `courseId`: "Required UUIDs, server-side association checked"; `purpose`: "`consultation`, `follow_up`, `appointment_confirmation`, `trial_reminder`"; `language`: "`vi`, `en`"; `tone`: "`professional`, `friendly`"; `appointmentId`: "Required UUID for appointment-based purposes; omitted for others". `currentDraft.subject`: "Required only for rewrite; nonblank, at most 200 length units; no embedded CR/LF"; `currentDraft.body`: "Required only for rewrite; nonblank, at most 8,000 length units"; `feedback`: "Optional only for rewrite; trim, at most 1,000 length units". Provider subject/body: "Same nonblank field limits; exactly these two output fields". Use JavaScript/Zod UTF-16 length consistently; forbid currentDraft/feedback on generate/regenerate, unknown nested fields and client actor/org/context overrides. Reject rather than silently truncate user text.

  **Done when**: Exact-boundary and over-limit inputs, unsupported enums, wrong operation/field combinations, invalid UUIDs, CR/LF subject and extra response fields have meaningful unit checks. Errors expose field names without submitted values. Schemas do not authorize a resource merely because its UUID is valid.

  **Validation**: Eighteen schema tests pass, including public error-envelope checks through existing middleware. The current full backend regression passes 65/65 tests. Authorization, data associations and API/UI behavior require their own acceptance checks; schema validation does not establish them. See [verification.md](verification.md).

- [x] T003 Implement disabled/mock/live provider selection in `src/backend/src/modules/ai/ai-provider.js`, extend `src/backend/src/config/settings.js` and `src/backend/.env.example`, and add mode/configuration checks to `src/backend/tests/unit/ai-email.test.js`.

  **Dependencies**: T002. **Acceptance**: AC-104, AC-307; F09-FR-007/017; BE-42.

  **Done when**: `AI_MODE` defaults to disabled; live mode retains Anthropic, uses only the server-side configured key/model and reports missing credentials as AI unavailable without stopping ordinary CRM use. Mock is explicitly labelled, limited to synthetic dev/test use and rejected in production. Live F09 rejects unsafe SDK `DEBUG=true` logging. The adapter supports injected deterministic test behavior without a public bypass endpoint or hidden production test flag. No live request is made by default or by unit tests.

  **Validation**: Eleven provider-mode/configuration tests pass. The actual SDK is exercised with injected in-memory fetch, without an external AI call. The adapter offers internal Message access and validated draft generation; current API routes do not yet use it. See [verification.md](verification.md).

- [x] T004 Add complete generation deadlines, abort and safe provider-error mapping in `src/backend/src/modules/ai/ai-provider.js`, with response-validation helpers in `src/backend/src/modules/ai/email-content.js` and focused failure tests in `src/backend/tests/unit/ai-email.test.js`.

  **Dependencies**: T003. **Acceptance**: AC-301, AC-302, AC-307; F09-FR-007/015/017; BE-42/44.

  **Done when**: Disable SDK retries with `maxRetries: 0`, cap initial output at `max_tokens=2500`, accept only a strict subject/body JSON object (optionally one surrounding JSON fence), and reject blank, oversized, extra-field, truncated or tool-use output. Enforce a 19-second server lifecycle budget, including context/quota waits and full response parsing, under an AbortController; bound individual waits by remaining time. Tests include stalled response bodies, unavailability, upstream rate limiting, malformed output and captured logs without keys/draft/feedback. The orchestration deadline is wired in T009; this task alone does not prove the full API timing target. Map unusable output to `503 AI_INVALID_RESPONSE`, unavailable provider to `503 AI_UNAVAILABLE` and elapsed deadline to `504 PROVIDER_TIMEOUT`.

  **Validation**: Fourteen response/deadline tests pass; total F09 coverage is 43/43 tests and full backend regression is 65/65. Tests cover stalled SDK response-body consumption, non-cooperating work, shared absolute deadlines, cancellation/listener cleanup, expired requests without dispatch and late-result isolation. API orchestration must use withAIDeadline around context/quota work and pass the same deadlineAt/signal into generateDraft. Factual-context filtering, database integration and live-provider acceptance are separate scope. See [verification.md](verification.md).

**Foundation checkpoint**: T002-T004 provide strict shared types and deterministic failure seams. No stored-row or mock-as-live success is introduced. App, scope and quota acceptance still requires the story work below.

## Phase 3 - US1: Generate a Contextual Email (Priority P1)
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Goal**: Read currently permitted context and generate an editable transient draft from Lead Detail. Shared quota/privacy foundations in this phase also serve US2/US3.

**Independent test**: An owning Counselor and in-scope Manager use a synthetic Lead with suitable course and appointment fixtures; valid requests return bounded, correctly labelled subject/body, while bad-role/scope/context requests make zero provider calls. Test each purpose/language combination against known facts. A controlled provider does not certify live content quality.

- [ ] T005 [US1] Implement current Lead context authorization/projection in `src/backend/src/modules/ai/email-context.service.js`, reusing `src/backend/src/modules/crm/lead-policy.js`, and add real-session scope assertions in `src/backend/tests/integration/ai-email-drafts.test.js`.

  **Dependencies**: T002-T004; database execution requires T001. **Acceptance**: AC-101, AC-103, AC-106, AC-205; F09-FR-001/002/004; BE-43.

  **Done when**: Active authenticated Manager/Counselor role and organization/current Lead scope are checked on every context/generation/rewrite request. Counselor ownership is current, not former-owner read-only access; Admin and foreign identities cannot cause a provider call. Managers follow current Lead policy, including its existing unassigned-Lead read scope. Archived Leads cannot generate. Select named fields rather than whole rows; inaccessible/missing Leads use scope-hiding 404 and forbidden roles use 403. Recheck identity/Lead scope at quota admission in T008/T009.

  **Implementation / validation (2026-12-19)**: `loadEmailLeadContext` refreshes active session, organization, role and team inside the caller's transaction; `getEmailLeadContext` provides a read-only transaction wrapper. Current Lead scope uses `leadTeamReadScopeClause`, without assignment-history access. Explicit projection separates the public Lead summary from request-local personalization names and private contacts used only for redaction. Eleven unit and eleven real-session Lead-scope integration cases pass; the new public GET also exercises session/role/ownership/team/organization boundaries. Backend unit regression passes 121/121. GET context is wired; generation/rewrite authorization and provider non-dispatch acceptance remain part of T009. See verification section 7.

- [ ] T006 [US1] Connect F05 suitable-course results and F06 appointment/recent consultation projection in `src/backend/src/modules/ai/email-context.service.js`, using `src/backend/src/modules/crm/course-suggestion.service.js`, and extend `src/backend/tests/integration/ai-email-drafts.test.js`.

  **Dependencies**: T005; database execution requires T001. **Acceptance**: AC-102, AC-103, AC-105, AC-205; F09-FR-003/004; BE-43.

  **Done when**: Deduplicate course IDs in F05 ranking order without defining new matching rules. Missing profile/no suitable course returns the documented context issue and prevents generation. Validate selected appointment organization, Lead, course, future start, scheduled status and positive interval; trial reminder requires trial_class, while confirmation allows placement_test/trial_class. Consultation/follow-up omit appointmentId. Project "At most three latest permitted `call`, `meeting`, `note` activities, ordered by `occurred_at DESC, id DESC`" with summary length "at most 500 length units each" after bounding/sanitization. Do not turn full capacity into an availability promise. A minimal shared F05 read primitive may be extracted only if required to avoid nested transactions; its behavior must remain unchanged and be regression-tested.

  **Implementation / validation (2026-12-19)**: `loadEmailContext` / `getEmailContext` reuse the extracted `loadCourseSuggestions` primitive in one read-only transaction. `emailContextOptions` exposes only public choices; `selectEmailDraftContext` validates current course and purpose-specific appointment. Course grouping preserves F05 order and internal availability facts; consultation text is limited to three ordered records of 500 UTF-16 units each. Nineteen context/F05 unit cases pass, including the real F04 resolver's normalized-level case; F09 unit coverage is 99/99 and backend regression is 121/121. Seven context service integration cases pass. Public GET cases additionally create a real F04 assessment and verify resulting course/appointment options, incomplete profiles and no matches. Full generation/rewrite acceptance remains pending; T006 stays open. See verification section 7.

- [x] T007 [P] [US1] Implement context minimization, safe placeholders, prompt assembly and factual-output checks in `src/backend/src/modules/ai/email-content.js`, with adversarial synthetic examples in `src/backend/tests/unit/ai-email.test.js`.

  **Dependencies**: T004, T006. **Acceptance**: AC-104, AC-106, AC-202; F09-FR-005/006/007; BE-43/44.

  **Parallel opportunity**: May overlap T008 after the relevant prerequisites are complete; neither task depends on the other.

  **Done when**: Only selected course/appointment facts, sanitized permitted summaries, options and sanitized rewrite text/feedback reach the provider. Raw IDs, contacts, date of birth, credentials, unrelated records and whole CRM rows are excluded. Replace known names/contacts with safe placeholders; reject recognizable credentials or text that cannot pass the permitted-content checks. Keep placeholder maps request-local; restore permitted names then revalidate lengths. Treat text as data, validate explicit date/time/price claims against supplied facts, and reject unusable responses without logging them. Tests cover free-text instructions, edited drafts and feedback, not only first-generation context; record the limits of pattern/factual checks rather than claiming perfect filtering or prompt-injection prevention.

  **Implementation / validation**: `prepareEmailDraftContent` returns a minimized frozen `providerRequest`, request-local `finalizeDraft` and `dispose`. Typed facts use explicit tokens; local restoration supplies the selected VND tuition/duration and Vietnam appointment dates/times/room, then validates subject/body again. Unknown tokens, literal numeric facts, common unsupported verbal claims, credential/contact/ID/link output and unsafe input fail with fixed error codes. Known contacts are read only for local redaction and excluded from public options/provider fields. Twenty-six adversarial unit cases pass, including current draft/feedback, name collisions, midnight dates, field expansion, disposal, mock compatibility and actual SDK serialization through in-memory transport with log inspection. Current F09 coverage: 98/98; backend: 120/120. Component completion does not certify semantic correctness, production API wiring, DB integration or live-provider quality; T009 must use this boundary and dispose it in finally. See [verification.md](verification.md).

- [ ] T008 [P] [US1] Add content-free quota storage through `src/backend/src/db/migrations/0018_ai_generation_quota.sql`, implement `src/backend/src/modules/ai/ai-quota.service.js`, and add concurrency/expiry checks in `src/backend/tests/integration/ai-email-drafts.test.js` and migration coverage in `src/backend/tests/integration/migrations.test.js`.

  **Dependencies**: T001, T002, T006. **Acceptance**: AC-103, AC-205, AC-303, AC-306; F09-FR-013/015/018; BE-43/44.

  **2026-12-19 progress**: Metadata-only schema and `readAIQuota` are implemented. GET context counts unexpired attempts for the refreshed actor without reservations or pruning. Migration integrity and HTTP quota isolation/expiry/read-only cases are included. Atomic admission, refunds, maintenance and concurrency remain to be implemented; this task is not complete.

  **Parallel opportunity**: May overlap T007 without modifying its files, once the database gate and shared prerequisites are complete.

  **Constraints**: Persist only `id` ("UUID primary key generated server-side for the reservation"), `org_id` ("Required organization ID; existing organization foreign key"), `user_id` ("Required user ID; composite `(org_id,user_id)` foreign key to `users(org_id,id)` prevents cross-organization association") and `accepted_at` ("Required `timestamptz`, assigned from the database clock at admission"). Add `(org_id,user_id,accepted_at)` and `(accepted_at)` indexes. Do not store Lead IDs, subject/body, feedback, contacts or provider output in quota rows.

  **Done when**: Serialize an organization/user rolling 60-minute reservation with bounded advisory lock/statement waits; recheck active identity/Lead scope, prune expired rows, admit below ten and commit before provider dispatch. Ten concurrent attempts are admitted and the eleventh is rejected across tabs/processes; expiry/reset and metadata cleanup are verified. Validation/disabled-service failures consume none; dispatched provider errors/timeouts do consume allowance. Release only known non-dispatched reservations and document the conservative crash-gap exception. Provider work holds no database connection/transaction. Add bounded expiry maintenance and shutdown cleanup. Confirm the migration number against the resolved integrated history instead of silently editing existing versions.

- [ ] T009 [US1] Implement the context endpoint and stateless generate/regenerate/rewrite orchestration in `src/backend/src/modules/ai/ai.routes.js` and `src/backend/src/modules/ai/email-draft.service.js`, add controlled provider injection in `src/backend/src/app.js`, and extend the safe error-detail allowlist in `src/backend/src/middleware/error.js`.

  **Dependencies**: T003-T008. **Acceptance**: AC-103 through AC-106, AC-202, AC-203, AC-205, AC-301 through AC-303; F09-FR-004/007/009/015/017; BE-43.

  **2026-12-19 progress**: GET is wired through `getEmailDraftOptions` in `email-draft.service.js`, using one read-only transaction. Seven public HTTP cases cover persisted F04 assessment/context, privacy/no writes, strict queries, session/role/scope denial, missing/empty profiles and rolling quota reads. POST remains legacy; generation/rewrite and its quota/deadline acceptance are not completed by this increment.

  **Done when**: `GET /api/ai/email-drafts/context?leadId=...` reads options/quota without charging; `POST /api/ai/email-drafts/generate` supports all three operations and returns 200 with subject/body/mode/quota, never a persisted draft ID. Revalidate associations, sanitize, check service/deadline, reserve quota and dispatch once in that order. Wire the 19-second full request budget and abort on timeout/disconnect, ignoring late completion. Both responses and AI errors use no-store. Handle documented 400/401/403/404/409/413/422/429/503/504 errors; local exhaustion has bounded Retry-After/reset metadata, distinct from upstream 429. Use only injected in-process test dependencies, not externally selectable provider bypasses. Add no generic request-body audit or email-delivery side effects.

- [ ] T010 [US1] Retire legacy persistence/history handlers in `src/backend/src/modules/ai/ai.routes.js`, remove the draft-list page from `src/frontend/src/pages/pages.jsx` and navigation from `src/frontend/src/components/Layout.jsx`, and redirect the old frontend URL in `src/frontend/src/App.jsx`.

  **Dependencies**: T009. **Acceptance**: AC-207, AC-306; F09-FR-012/013/018.

  **Done when**: Old list/PATCH/approve/discard endpoints return the normal authenticated 404 without querying/mutating stored drafts or writing body audits. `/email-drafts` redirects to `/leads` with replacement navigation. Remove the obsolete export without leaving a broken route/import. Preserve the existing table, rows, historical audits and migration files. No new draft history, delivery status or automatic mail sender is introduced.

- [ ] T011 [US1] Complete and execute backend scope/context/quota/persistence coverage in `src/backend/tests/integration/ai-email-drafts.test.js`, adapter/content coverage in `src/backend/tests/unit/ai-email.test.js`, relevant migration assertions in `src/backend/tests/integration/migrations.test.js`, and record exact commands/results in `src/specs/013-pa5-ai-email-draft/verification.md`.

  **Dependencies**: T001-T010. **Acceptance**: AC-103 through AC-106, AC-202, AC-203, AC-205, AC-301 through AC-303, AC-306, AC-307; SC-004 through SC-008; BE-44.

  **Done when**: Tests use real fixture login and a deterministic injected provider, not live calls; prove invalid/scope-denied requests make zero calls/charges, correct rewrites use sanitized current text, races cannot exceed quota, stalled responses terminate, retired routes do not leak and only content-free quota metadata persists. Inspect captured logs/provider payloads and unchanged business records. Run appropriate unit/integration checks and record actual counts/failures separately, including unrelated pre-existing failures; do not edit expectations just to claim a passing suite. Blocked tests remain explicitly NOT RUN/blocked with the reason.

- [ ] T012 [US1] Add the fixed-Lead entry point and initial drafting form in `src/frontend/src/pages/pages.jsx` and `src/frontend/src/components/AIEmailDraftDialog.jsx`, using the option and text limits from `src/backend/src/modules/ai/email-draft.schema.js`/the contract.

  **Dependencies**: T009-T011. **Acceptance**: AC-101, AC-102, AC-104, AC-105; F09-FR-001/003/007/008.

  **Done when**: An authorized current Lead opens the dialog with one course, purpose, vi/en and professional/friendly choices and the required matching appointment. Show unavailable/missing/stale context without substituting data. Generate explicitly and display subject/body as inert editable text, visibly labelling mock/live. Keep data in mounted component memory only; each request belongs to that fixed Lead. T013 adds the complete copy interaction; T015-T017 complete safe leave and failure behavior before release.

**US1 checkpoint**: Initial scoped draft generation can be tested end to end with synthetic fixtures. It is an internal increment, not a release-ready F09 while US2/US3 safeguards remain incomplete.

## Phase 4 - US2: Edit, Rewrite and Copy (Priority P1)
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Goal**: Give the user direct text control, feedback-based rewriting and copying for external manual sending.

**Independent test**: Start from a valid fixture draft in the dialog, edit subject/body, copy each value, request regeneration/rewrite and simulate failure/declined replacement. Verify the current revision survives independently of live provider quality.

- [ ] T013 [US2] Implement direct editing and per-field copy/fallback behavior in `src/frontend/src/components/AIEmailDraftDialog.jsx`, using the existing styles in `src/frontend/src/index.css` where needed.

  **Dependencies**: T012. **Acceptance**: AC-201, AC-206, AC-207; F09-FR-008/011/012.

  **Done when**: Both fields remain directly editable; Copy reads the latest edited values and shows success. Clipboard failure explains manual selection/copy without destroying text. Manual editing/copying makes no AI request and consumes no quota. Subject/body use plain input/textarea rendering rather than executable markup; sending remains external to CRM. Verify with the browser and request-count observation rather than a test that merely mirrors the copy implementation.

- [ ] T014 [US2] Add feedback, regenerate/rewrite requests, revision-aware replacement candidates and acceptance confirmation in `src/frontend/src/components/AIEmailDraftDialog.jsx`.

  **Dependencies**: T009, T013. **Acceptance**: AC-202 through AC-205; F09-FR-009/010/016.

  **Done when**: Explicit Rewrite submits the current edited subject/body and optional trimmed feedback limited to 1,000 length units; Regenerate submits current valid options without a draft/feedback object. Enforce the subject limit of 200 and body limit of 8,000 before rewrite without truncating edits. Keep current text editable/copyable while a request runs; disable duplicate AI submissions. Store a valid response as an in-memory candidate, compare the latest edit revision (including edits during the request), and ask before replacing manual edits. Declining or any failure preserves the current draft. Every generation uses the backend quota and reauthorization flow, not a separate bypass.

**US2 checkpoint**: Copy matches current edits and failed/declined rewrites do not lose them. Backend behavior is established by T009/T011; T019 supplies the final browser evidence.

## Phase 5 - US3: Recovery and Safe Disposal (Priority P1)
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Goal**: Keep CRM usable through AI failure and ensure closed/unauthorized interactions cannot recover or display drafts.

**Independent test**: Start with a controlled valid draft and pending response. Exercise close, route links, Back/Forward, programmatic navigation, Lead switch and forced logout; separately exercise quota/provider failure. Observe text, requests, storage and core CRM workflows.

- [ ] T015 [US3] Convert the router root in `src/frontend/src/App.jsx` and `src/frontend/src/main.jsx` to the existing data-router APIs and implement in-app discard coordination in `src/frontend/src/components/DraftInteractionContext.jsx` and `src/frontend/src/components/AIEmailDraftDialog.jsx`.

  **Dependencies**: T010, T014. **Acceptance**: AC-304, AC-305; F09-FR-014.

  **Done when**: Preserve all URL paths, providers, role guards and redirects while enabling useBlocker under RouterProvider (not under BrowserRouter). An open drafting interaction warns before ordinary close/SPA navigation; cancel keeps it, confirm discards and continues. Test links, Back/Forward and programmatic transitions; a separate beforeunload listener handles document unload subject to browser restrictions. Regression-check sign-in/refresh, Lead deep links and existing protected routes. Do not claim guaranteed custom native warning text or change unrelated route behavior.

- [ ] T016 [US3] Implement interaction/request token invalidation, HTTP cancellation, complete state disposal and authentication-loss handling in `src/frontend/src/components/AIEmailDraftDialog.jsx` and `src/frontend/src/components/DraftInteractionContext.jsx`, integrating explicit logout in `src/frontend/src/components/Layout.jsx` and existing auth events in `src/frontend/src/auth/AuthContext.jsx` only where needed.

  **Dependencies**: T015. **Acceptance**: AC-106, AC-204, AC-304 through AC-306; F09-FR-002/010/013/014.

  **Done when**: Compare Lead ID, interactionToken and requestToken before applying any result; late responses never reopen a closed form or populate another Lead. On confirmed close, unmount, Lead change or forced logout, clear subject/body, feedback, candidate, temporary maps and listeners and abort/invalidate requests. Forced auth loss overrides blockers so it cannot retain unauthorized text; user-requested logout can confirm disposal before initiating logout. Return/reload cannot restore draft/history, and no browser storage/shared response cache is used. Abort is not treated as proof of provider non-dispatch/refund.

- [ ] T017 [US3] Complete loading, validation, quota, provider-error, copy/disposal and bilingual presentation in `src/frontend/src/components/AIEmailDraftDialog.jsx` and `src/frontend/src/i18n.jsx`, preserving the existing API client behavior in `src/frontend/src/api/client.js`.

  **Dependencies**: T014, T016. **Acceptance**: AC-205, AC-206, AC-301 through AC-303, AC-307; F09-FR-011/015/016/017/018.

  **Done when**: All documented error codes select useful Vietnamese/English UI messages and restore appropriate controls, retaining current text on recoverable failures. Show quota/reset guidance and mock/live identity without exposing provider/raw errors. Add an independent 20-second browser deadline that includes token refresh/retry and never restarts after refresh; confirm SDK/backend timing remains independently bounded. Forced auth failure still clears text. Verify disabled/provider failure does not block Lead, interaction, task or appointment workflows. No timer or delayed result updates a disposed component.

**US3 checkpoint**: Transient disposal, navigation/auth isolation and recoverable errors are complete. All stories are now candidates for final integrated acceptance, not automatically certified by their unchecked task descriptions.

## Phase 6 - PA5 Test Cases, Regression and Handoff
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Goal**: Produce honest reproducible evidence for the final integrated build and prepare review by Nguyen Quang Huy.

- [ ] T018 [P] Write at least ten F09/UC-002 manual functional cases in `docs/management/PAs/PA5/A_Testing/F09_Test_Cases.md`, mapping them to all twenty acceptance scenarios in `src/specs/013-pa5-ai-email-draft/spec.md`.

  **Dependencies**: Approved spec/plan/contract; case design can overlap implementation in different files. **Acceptance**: SC-001 through SC-008, especially SC-008; BE-44/50.

  **Done when**: Each case has ID, synthetic input facts, preconditions, explicit steps, expected subject/body factual criteria or failure outcome, and reviewer attribution. Cover four purposes, both languages and tones, edits/copy, feedback/regeneration, access/context failures, quota/deadline/invalid output and transient disposal. Review relevant existing generated cases and document corrections/additions rather than submitting them unchanged. Use more than ten cases when needed; execution results remain unfilled until actually run. Include deterministic mock and separate live-content case definitions without authorizing live execution.

- [ ] T019 Execute integrated F09/browser cases and related F06 smoke regression, recording dated actual outcomes in `docs/management/PAs/PA5/A_Testing/F09_Execution_Results.md`, linked defects/retests in `docs/management/PAs/PA5/A_Testing/F09_Bug_Report.md`, and F06 findings in `docs/management/PAs/PA5/A_Testing/F06_Regression_Ly.md`.

  **Dependencies**: T001-T018. **Acceptance**: All AC-101 through AC-106, AC-201 through AC-207 and AC-301 through AC-307; SC-001 through SC-008; BE-44/51.

  **Done when**: Run appropriate backend checks and `npm --prefix src/frontend run build`, then execute every designed manual case on the identified integrated build/mode. Verify context facts, copy, replacement races, full router/auth disposal, no retained draft/log content and unchanged historical/business data. F06 regression includes interaction timeline, create/reschedule/complete task, overdue and appointment conflict/context integration. Each Fail links at least one bug with ID, reproduction steps, expected/actual behavior, severity and status; retain the first failure and retest history. Distinguish NOT RUN/blocked from Pass. Live synthetic checks occur only after a separate explicit authorization and remain separately reported; no mock/build result is relabelled live. Send no real contact data to test a provider.

- [ ] T020 Reconcile completed tasks and evidence in `src/specs/013-pa5-ai-email-draft/tasks.md` and `src/specs/013-pa5-ai-email-draft/verification.md`, update affected design documents in `src/specs/013-pa5-ai-email-draft/` and Ly's factual entry in `docs/management/PAs/PA5/AI_Usage_Report.md`, and prepare the review/test-summary handoff for Nguyen Quang Huy.

  **Dependencies**: T019. **Acceptance**: SC-008 and final PA5 traceability; BE-44 and the F09 slice of BE-47/57.

  **Done when**: Record exact commands/counts and UI/live evidence separately, map every requirement/AC to actual results, mark tasks complete only when supported, and identify any unresolved blocker/bug. Update only documents affected by the accepted implementation, preserving historical evidence. The reviewer is named without fabricating their completed review or signature. Prepare the handoff for Ly to share; external messaging, PDF export, commits and pushes require the relevant authorization and are not performed automatically by this task.

## Dependencies and Execution Order
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Recommended sequential path preserves the user-approved T001-T020 outline. The database gate T001 must clear before T008/T011/T019; pure schema/provider unit work can proceed separately while that external integration blocker is being resolved. Backend tasks must respect the exact dependencies listed above; T012 is reached only after the backend checkpoint passes. T013-T017 complete the UI; T019 follows all required implementation and case design; T020 follows execution.

```mermaid
flowchart TD
    T001["T001: DB and migration gate"] --> T008
    T001 --> T011
    T001 --> T019
    T002 --> T003 --> T004 --> T005 --> T006
    T006 --> T007
    T006 --> T008
    T007 --> T009
    T008 --> T009
    T009 --> T010 --> T011 --> T012 --> T013 --> T014
    T014 --> T015 --> T016 --> T017 --> T019
    T018["T018: cases from approved design"] --> T019
    T019 --> T020
```

The graph summarizes the critical order; the explicit dependency paragraphs include additional shared prerequisites. Historical BE ordering remains BE-42 (BE-04/06/11), BE-43 (BE-42/20/22/31), BE-44 (BE-43) and BE-47 (BE-46/41/44). F09 task completion does not complete unrelated BE-47 or PA5 work.

## Parallel Opportunities and Incremental Delivery
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

- **US1**: After T006 and a cleared database gate, T007 content/unit work and T008 quota/migration/integration work touch different implementation/test files and can overlap. Merge both before T009 orchestration. T018 case design can also proceed from the approved documents.
- **US2**: T013 and T014 deliberately remain sequential because they share the dialog and edit revision state. Independent synthetic-case preparation in T018 can overlap; do not edit the same dialog concurrently.
- **US3**: T015-T017 deliberately remain sequential because routing, interaction lifecycle and localized failure behavior share components. Case/evidence preparation can overlap in T018, but actual T019 results require the final integrated behavior.

There is no automatic parallel-agent execution implied. Ly can work sequentially throughout.

The initial MVP demonstration is the US1 checkpoint with a controlled provider. It must stay an internal increment until US2/US3 complete: FR-019 disposal, error recovery and manual sending boundaries are release requirements, not optional polish. Delivery increments add direct copy/rewrite control, complete navigation/auth safety and integrated evidence. Review scope or business-rule changes explicitly and preserve actual verification outcomes.

## Coverage Map
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Acceptance scenario | Primary tasks | Final evidence |
|---|---|---|
| AC-101 | T005, T012 | T018-T019 |
| AC-102 | T002, T006, T012 | T018-T019 |
| AC-103 | T005-T009, T011 | T018-T019 |
| AC-104 | T002-T004, T007, T009, T012 | T018-T019 |
| AC-105 | T002, T006, T009, T012 | T018-T019 |
| AC-106 | T005, T009, T011, T016 | T018-T019 |
| AC-201 | T013 | T018-T019 |
| AC-202 | T002, T007, T009, T014 | T018-T019 |
| AC-203 | T009, T014 | T018-T019 |
| AC-204 | T014, T016 | T018-T019 |
| AC-205 | T005, T008-T009, T014, T017 | T018-T019 |
| AC-206 | T013, T017 | T018-T019 |
| AC-207 | T010, T013 | T018-T019 |
| AC-301 | T004, T009, T017 | T018-T019 |
| AC-302 | T004, T014, T017 | T018-T019 |
| AC-303 | T008-T009, T011, T017 | T018-T019 |
| AC-304 | T015-T016 | T018-T019 |
| AC-305 | T015-T016 | T018-T019 |
| AC-306 | T008, T010, T016 | T018-T019 |
| AC-307 | T003-T004, T017 | T018-T019 |

| Local requirement | Implementation tasks |
|---|---|
| F09-FR-001 | T005, T012, T016 |
| F09-FR-002 | T005, T008-T009, T016 |
| F09-FR-003 | T002, T006, T012 |
| F09-FR-004 | T005-T006, T008-T009 |
| F09-FR-005 | T007, T009 |
| F09-FR-006 | T007, T009 |
| F09-FR-007 | T002-T004, T007, T009, T012 |
| F09-FR-008 | T012-T013 |
| F09-FR-009 | T002, T009, T014 |
| F09-FR-010 | T014, T016-T017 |
| F09-FR-011 | T013, T017 |
| F09-FR-012 | T010, T013 |
| F09-FR-013 | T008, T010, T016 |
| F09-FR-014 | T015-T016 |
| F09-FR-015 | T004, T008-T009, T017 |
| F09-FR-016 | T014, T017 |
| F09-FR-017 | T003-T004, T009, T017 |
| F09-FR-018 | T008-T010, T017 |

All acceptance/requirement rows are design coverage assignments, not passing results. T011 supplies backend evidence; T018-T020 supply case design, final actual results and handoff. SC-001 is checked by content cases, SC-002 by edit/copy cases, SC-003 by rewrite retention, SC-004 by timeout/quota cases, SC-005 by access/context checks, SC-006 by disposal/persistence inspection, SC-007 by failure/CRM smoke checks and SC-008 by the final documented execution/bug record.

## Task Counts and Workflow Record
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Twenty tasks: setup 1 (T001), shared foundation 3 (T002-T004), US1 8 (T005-T012), US2 2 (T013-T014), US3 3 (T015-T017), final evidence/handoff 3 (T018-T020). `[P]` marks T007, T008 and T018 only. Current state: T001-T004 and T007 complete within their stated scope, fifteen open. T008-T009 have partial schema/read-only GET implementation; generation and browser acceptance remain open.

The feature uses the repository's Spec Kit templates and active constitution: specification, clarification, design, task definition, consistency review, implementation and verification. Select `specs/013-pa5-ai-email-draft` explicitly rather than deriving it from the Git branch name. No extension hooks are configured. Record unit, integration, browser and live-provider results separately in verification.md; task completion requires evidence appropriate to its acceptance criteria.
