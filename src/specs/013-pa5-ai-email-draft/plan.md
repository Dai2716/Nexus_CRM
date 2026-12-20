# Implementation Plan: AI Email Draft Assistant
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Feature**: F09/UC-002 | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Status (2026-12-20)**: Implemented and technically verified in mock/controlled mode; ready for Huy peer review. Current quota migration is 0018, both API endpoints and the transient dialog are delivered, and the data router preserves existing paths/guards. The design below retains decision history; current outcomes are in verification section 8.

## Summary
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Deliver F09 from Lead Detail: generate a contextual email, edit subject/body directly, request a rewrite using optional feedback, copy the latest reviewed text and discard it on leaving. Retain Anthropic and the current application stack. Keep drafts in component memory and persist only content-free quota metadata. Align the legacy API/UI with FR-019 while preserving existing historical data.

Design decisions and evidence are in [research.md](research.md); entities and lifecycle in [data-model.md](data-model.md); interfaces in [API contract](contracts/ai-email-api.md); reproduction and validation steps in [quickstart.md](quickstart.md).

## Technical Context
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Area | Planned approach |
|---|---|
| Language/runtime | Existing JavaScript ESM; Node.js 22 or later as required by backend package |
| Server | Express, Zod, pg/PostgreSQL, existing active-session middleware and scoped Lead policy |
| Provider | `AI_PROVIDER=gemini` (Gemini REST `generateContent`, free tier) or `anthropic` (existing SDK); per-call retry disabled, abort/deadline handling, strict response validation shared by both |
| Browser | Existing React, Axios and React Router; data-router root required for complete leave blocking |
| Storage | PostgreSQL only for quota metadata; component memory for draft, feedback and replacement candidate |
| Verification | Existing Node test harness, isolated marked loopback test DB, frontend build, manual browser/content checks |
| Budget | Server 19 seconds end-to-end; browser restores controls at 20 seconds; ten accepted attempts per user in rolling 60 minutes |
| Scope | Four purposes; `vi`/`en`; `professional`/`friendly`; current authorized Lead and one suitable course |
| Dependencies | Reuse current packages; no new service, mail integration, draft store or external sanitization provider |

## Constitution Check
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Principle | Pre-design and post-design assessment |
|---|---|
| Scope and traceability | F09/UC-002 and FR-019 govern behavior. BE-42/43/44 identifiers are corroborated by the active API contract and historical task descriptions. BE-47 covers only the frontend integration slice here; its unrelated work is excluded. Historical index state is not treated as current dependency acceptance. |
| Authorization | Check active identity, role, organization, current Lead access and every selected association on each request; no Admin or former-Counselor-owner drafting. |
| Transactions | Quota admission is serialized and committed before provider work. No provider call inside a transaction; no Lead, task, course, appointment, stage or enrollment mutation. |
| Evidence | Separate static document review, automated mock checks, browser acceptance and live synthetic-provider evidence; no unrun result is marked Pass. |
| Minimal change/data preservation | Retain stack and historical rows; add only quota storage. Shared router changes are necessary for the specified leave behavior and require regression checks. |
| Workflow | This step creates only the five approved design documents. Detailed tasks and implementation follow separate user approval. No automatic commit or push. |

The design introduces no new business scope. Tone and failed-attempt quota choices were confirmed by Ly on 2026-12-12. The historical BE dependency order remains: BE-42 depends on BE-04/06/11; BE-43 on BE-42/20/22/31; BE-44 on BE-43; BE-47 on BE-46/41/44. Verify current prerequisites rather than inferring completion from archived labels. The migration collision below is a real execution prerequisite, not a reason to change the specification.

## Project Structure and Change Boundaries
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

The five design outputs are `plan.md`, `research.md`, `data-model.md`, `contracts/ai-email-api.md` and `quickstart.md` in this feature directory. Existing `spec.md` and its quality checklist remain unchanged in this step.

The following application paths describe future changes; new files do not exist yet:

| Path relative to repository root | Future responsibility |
|---|---|
| `src/backend/src/modules/ai/ai.routes.js` | Replace legacy routes with context and stateless generation routes; enforce roles; no body audit |
| `src/backend/src/modules/ai/email-draft.schema.js` | Strict options, mode and bounded input/output schemas |
| `src/backend/src/modules/ai/email-context.service.js` | Current Lead/association checks, suitable-course options and explicit context projection |
| `src/backend/src/modules/ai/email-content.js` | Sanitization, placeholder mapping, prompt assembly and output validation |
| `src/backend/src/modules/ai/ai-provider.js` | Disabled/mock/live adapter, remaining deadline, safe error mapping and injected provider for tests |
| `src/backend/src/modules/ai/ai-quota.service.js` | Atomic per-user rolling-window admission and metadata cleanup |
| `src/backend/src/modules/ai/email-draft.service.js` | Orchestrate validation, context, quota and provider lifecycle |
| `src/backend/src/db/migrations/0014_ai_generation_quota.sql` | Proposed additive quota migration; recheck next free version after integration resolves existing duplicates |
| `src/backend/src/config/settings.js`, `src/backend/.env.example` | Explicit `AI_MODE`, safe defaults and live debug restriction |
| `src/backend/src/app.js` | Inject an optional AI provider dependency into app/router construction for controlled tests; production default remains configured adapter |
| `src/backend/src/middleware/error.js` | Allow only bounded quota reset/remaining metadata in AI domain errors; retain sanitized envelopes |
| `src/frontend/src/components/AIEmailDraftDialog.jsx` | Form, current text, rewrite feedback, copy, replacement and disposal confirmation |
| `src/frontend/src/components/DraftInteractionContext.jsx` | In-memory discard coordination for route transitions and explicit/forced logout |
| `src/frontend/src/pages/pages.jsx`, `src/frontend/src/i18n.jsx` | Lead Detail entry point, remove old draft-list export and provide UI translations |
| `src/frontend/src/App.jsx`, `src/frontend/src/main.jsx` | Preserve route/protection semantics while switching to data-router root |
| `src/frontend/src/components/Layout.jsx` | Remove saved-draft navigation; coordinate explicit logout disposal |
| `src/backend/tests/unit/ai-email.test.js`, `src/backend/tests/integration/ai-email-drafts.test.js` | Controlled adapter/content/deadline checks and real-session scoped API/quota checks |

No modifications to F05 matching rules, F06 scheduling/results, historical migrations, old source snapshots or existing stored drafts are planned. Export a minimal shared F05 read primitive only if needed to avoid nested transactions, retaining identical matching behavior and adding regression coverage.

## Request and Data Flow
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

1. Open the dialog for the fixed Lead. Read scoped options and current quota without charging a generation. Disable generation when suitable courses or required appointments are unavailable.
2. Send only selected identifiers/options and, on rewrite, current edited subject/body plus optional feedback. The browser supplies no trusted actor, organization, role, contact details or free-form replacement context.
3. Validate the strict input; recheck current actor/session, Lead access, non-archived state, F05 selection and F06 appointment association. Build and sanitize a bounded explicit context. Check service mode and deadline before quota admission.
4. Serialize quota admission, recheck trusted identity/Lead scope at that boundary, commit a content-free reservation and release the DB client. Start the provider immediately within the remaining budget. A known pre-dispatch cancellation releases the reservation; uncertain/dispatched work counts until expiry.
5. Validate output, restore permitted placeholders and return a no-store response with subject/body, mode and quota snapshot. No persisted draft ID is created. Never send provider payloads or secrets in errors.
6. Apply a result only when its Lead, interaction token and request token still match. Keep the existing draft until replacement is accepted; compare the latest edit revision. Close/logout/Lead changes abort and invalidate outstanding work.

```mermaid
sequenceDiagram
    actor User
    participant Form as Lead Draft Form
    participant API as F09 API
    participant DB as CRM and Quota DB
    participant AI as Provider Adapter
    User->>Form: Generate or rewrite
    Form->>API: Options and optional current text/feedback
    API->>DB: Revalidate scope and context
    DB-->>API: Permitted facts
    API->>API: Sanitize and check mode/deadline
    API->>DB: Serialize and commit quota reservation
    DB-->>API: Remaining allowance
    API->>AI: Minimal context with abort deadline
    AI-->>API: Subject/body or failure
    API-->>Form: Validated no-store result or safe error
    Form->>Form: Check interaction and edit revision
    User->>Form: Review, edit and copy
```

## Compatibility and Privacy
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

- Keep the existing generate URL but intentionally replace legacy `201`/stored-row semantics with `200`/transient output. Reject `studentId`, `notes`, `to_email` and client-supplied context. Use `follow_up` instead of legacy `parent_followup`; document this coordinated frontend/backend change in the contract.
- Remove the legacy list/edit/approve/discard handlers so they return the normal 404 without querying or auditing historical drafts. Redirect the old frontend `/email-drafts` URL to `/leads` with replacement navigation. The database table is retained without new writes or retrieval through F09.
- Set `Cache-Control: no-store` on context, generation and AI errors. Do not use browser storage, shared query caches, service-worker caches, console logging or request-body audit for draft/feedback data. Add no email-delivery activity/audit event.
- Keep API keys server-side. Reject live SDK debug logging. Generic operational request metadata is sufficient; no response-body logging or raw exception serialization.
- Use `useBlocker` after the data-router conversion, plus `beforeunload` for document unload. Forced invalid-session redirects override user discard blockers and clear the in-memory draft.

## Implementation Order and Verification
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

1. Resolve/verify integration prerequisites, then implement BE-42 schemas, explicit modes, controlled provider seam, full deadline and content checks. Unit tests must cover malformed output, retries disabled, stalled response body and sensitive-data logs.
2. Implement BE-43 scoped context, atomic quota and stateless generation/rewrite routes. Integration tests use real sessions and an injected deterministic provider; unauthorized/invalid requests must have zero provider calls and zero consumed allowance.
3. Implement the F09 frontend slice with direct editing, copy, rewrite candidate acceptance, stale-response tokens and complete leave/logout handling. Preserve unrelated routes and role guards.
4. Execute BE-44 failure/content checks and F09/F06 regression. Document at least ten manual F09 cases, exact results and linked bugs. Mock evidence cannot certify live quality; live synthetic validation remains a separate later action.

Traceability groups: US1 covers F09-FR-001 through 007 and 015 through 018; US2 covers 008 through 012 plus repeated authorization; US3 covers 013 through 018 and failure retention. All twenty acceptance scenarios in the specification must be represented in the later task/test coverage, even if the manual case count exceeds ten.

## Risks and Execution Prerequisites
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Risk or prerequisite | Planned treatment |
|---|---|
| Duplicate migration version `0012` | Current files conflict and runner rejects them. Coordinate a migration-history-safe resolution with integration owners before DB tests or adding the quota migration. Do not edit applied checksums/versions as an incidental fix. |
| F05 profile/assessment missing | Show unavailable suitable-course context and a route back to the relevant existing workflow; do not bypass F05 or invent eligibility. |
| Router root is shared | Keep paths/providers/guards unchanged; verify login, refresh, deep links, redirects, Back/Forward and existing Lead/task flows. |
| Free text and AI factual mistakes | Bounded sanitization, placeholders, strict output checks, adversarial synthetic tests and human review; no promise of perfect semantic filtering. |
| Reservation/provider crash gap | Release only attempts known not dispatched; unknown work may consume allowance until expiry. No automatic replay/refund after a crash. |
| Existing BE index paths are stale | Preserve exact historical IDs/dependencies, cite provenance, and verify prerequisites against current code/test evidence rather than archived status. |

## Validation Record for This Step
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

This is a documentation-only planning step. The final handoff reports static document checks separately from application execution. Unit tests, integration tests, frontend build, migrations and live AI calls are **NOT RUN** for this change. No `tasks.md`, feature pointer, source code, dependency, database or historical document is modified. Workflow adaptation and hook absence are recorded in research R08.
