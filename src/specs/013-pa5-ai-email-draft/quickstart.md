# Quickstart and Validation Guide: AI Email Draft Assistant
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Status (2026-12-20)**: F09 API, database quota, transient dialog, router/auth disposal and evidence are implemented. Use the current steps below; actual results and limits are in [verification.md](verification.md). Reviewer: Nguyen Quang Huy. External live AI has not been tested.

## 1. Prerequisites and Migration Status
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

- Use the agreed integrated checkout, Node.js 22 or later, installed package-lock dependencies, and PostgreSQL compatible with the project's PostgreSQL 16 test environment.
- For GET context, apply the integrated migrations through `0018_ai_generation_quota.sql` on the intended development database. `AI_MODE` and the context response are implemented; stateless output and quota admission are implemented.
- The integrated checkout has unique migration versions: course catalog is 0012 and public staff registration is 0013. Preserve applied histories/checksums; no renumbering or reset is needed for this increment. Migration replay is verified on a separate disposable database.
- Prepare synthetic fixtures with a current owning Counselor, same-team Manager, another Counselor/team/organization and an Admin. Include a non-archived Lead with sufficient F05 profile/assessment, a suitable course and a future scheduled matching trial/placement appointment. Generate future appointment times relative to execution time, not the fixed examples in the contract.
- Use [data-model.md](data-model.md) for content/retention limits and [API contract](contracts/ai-email-api.md) for exact request fields, enums and expected errors.

## 2. Development Configuration
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Keep existing local database/JWT/origin values in `src/backend/.env`; do not overwrite an existing environment file or commit secrets. The following setting is available for the new provider adapter:

```dotenv
AI_MODE=mock
```

Mock mode is for synthetic development/test data only. It must be visible as `mode: mock` and is rejected in production. An absent `AI_MODE` defaults to disabled, not mock. `AI_MODE=live` uses the server-only key of the provider selected by `AI_PROVIDER`: `gemini` (default in `.env.example`; `GEMINI_API_KEY` from Google AI Studio, free tier) or `anthropic` (`ANTHROPIC_API_KEY`, paid). `AI_MODEL` overrides the provider default (`gemini-3.5-flash-lite` or `claude-sonnet-4-6`) and `GEMINI_THINKING_LEVEL` (default `minimal`) limits Gemini reasoning inside the output cap; missing credentials return AI unavailable while other CRM functions remain usable. Keep SDK `DEBUG` unset/false. No real key is needed to author or review the documents.

On the intended local development database only:

```powershell
npm --prefix src/backend run db:migrate
```

Start backend and frontend in separate terminals from the repository root:

```powershell
npm --prefix src/backend run dev
```

```powershell
npm --prefix src/frontend run dev
```

Open the configured frontend origin (normally `http://localhost:5173`) and sign in through F01. Use existing synthetic fixture/seed instructions from the backend; this guide does not require a seed reset, shared database change or new credentials.

To inspect the implemented GET from the signed-in frontend, call the existing Axios client with `api.get('/ai/email-drafts/context', { params: { leadId } })`. Its base URL is already `/api`. Use an accessible Lead with a non-null team. A suitable course requires F05 profile inputs and a completed F04 assessment with a CEFR level. An incomplete profile returns 200 with `COURSE_PROFILE_INCOMPLETE` rather than invented course choices. This GET reports mode/quota without calling AI. The POST uses the new adapter and quota; historical list/update/approve/discard operations return authenticated 404.

## 3. Automated Verification
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Run the existing unit entry point and production frontend build from the repository root:

```powershell
npm --prefix src/backend run test:unit
npm --prefix src/frontend run build
```

Automated coverage verifies backend components, GET/POST context, quota concurrency/expiry, failures, deadline/disconnect, no content persistence and retired routes. Manual browser results are recorded separately; live-provider quality has not been tested. Reviewer: Nguyen Quang Huy. Unit cases use synthetic providers/clocks and cover request/output schemas, sanitization, placeholder restoration, disabled/mock/live behavior, no hidden retries, timeout including stalled response-body consumption, and logs without draft/feedback/key data.

For integration, first provision a **dedicated loopback PostgreSQL database whose name ends in `_test`**, with database comment `nexus-crm:isolated-test:v1`. Use an established isolated harness or a separately prepared local test database; never mark an application/shared database just to satisfy the guard. Set `TEST_DATABASE_URL` locally without printing credentials. The runner requires `DATABASE_URL` to be absent from the shell or identical to `TEST_DATABASE_URL`.

Once that isolated environment and migration prerequisites are ready:

```powershell
if (-not $env:TEST_DATABASE_URL) { throw 'Configure the isolated TEST_DATABASE_URL first.' }
if ($env:DATABASE_URL -and $env:DATABASE_URL -ne $env:TEST_DATABASE_URL) { throw 'DATABASE_URL must be absent or identical to TEST_DATABASE_URL.' }
npm --prefix src/backend run test:integration
```

The existing Bash/Docker alternative is `src/backend/scripts/test-docker.sh`; use it only where Bash and Docker are already available and the migration collision is resolved. It creates a disposable marked test DB and runs unit/integration stages; if an earlier stage fails, do not claim a later stage ran. Bash was unavailable during this planning step.

Required integration checks include real login/session authorization; own/team/foreign/former-owner boundaries; F05/F06 association changes; ten concurrent accepted attempts with the eleventh rejected; reset boundary; charged provider failures; invalid requests with zero charge/calls; and no new draft/business-record writes. Inject the provider through app construction, not an externally accessible test route or production environment backdoor. Automated tests must never invoke a paid/live provider implicitly.

## 4. Browser Acceptance Walkthrough
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Record build/commit, mode, test input facts, execution date, actual results and evidence for every case. The table is a walkthrough outline, not an executed result or a replacement for the later detailed PA5 test-case document.

| Case group | Steps | Expected outcome |
|---|---|---|
| Entry and initial generation | Open an owned Lead, choose purpose/course/language/tone, generate | Fixed Lead; editable nonblank subject/body; mode label; supplied facts only |
| Purpose/language matrix | Exercise four purposes in both languages and both tones using known fixtures | Correct purpose/language/tone; no invented price, schedule or commitment; applicable appointment facts included |
| Missing or stale context | Remove a required selection; invalidate course/appointment after form opens; use incomplete F05 profile | Useful validation/context error; no provider call or quota charge |
| Direct editing and copy | Edit subject/body and copy each; repeat while observing request count | Copied content exactly equals current edits; no AI call from editing/copying |
| Rewrite feedback | Enter "Make it shorter", select Rewrite, review the valid candidate | Uses latest draft and feedback; manual edits replaced only after confirmation |
| Replacement race | Edit again while rewrite is pending, then decline replacement | Latest edits remain; result cannot silently overwrite the new revision |
| Failure retention | Simulate provider unavailable, invalid JSON/blank/truncated output and stalled body | Error restores controls; valid old text/options remain; within deadline; dispatched attempt charged |
| Quota and tabs | Reach ten attempts across Leads/tabs; try again and later at expiry | Eleventh rejected before provider call; reset guidance; local edit/copy still usable |
| Copy failure | Deny/unavailable clipboard access, then select and copy manually | Actionable fallback; fields remain selectable/editable |
| Close and return | Cancel close once, then confirm; return/reload | Cancel preserves; confirm discards; no restored draft/history |
| Navigation and late results | Test sidebar link, Back/Forward, programmatic navigation and Lead switch during generation | Discard confirmation; late result never reopens form or populates another Lead |
| Authentication and roles | Use Admin/foreign/former-owner accounts; expire/revoke the active session | No unauthorized context/provider call; forced sign-in clears draft and bypasses leave blocker |
| Disabled mode and CRM | Disable AI; use Lead, interaction, follow-up task and appointment smoke flows | AI unavailable without fake success; ordinary authorized CRM workflows remain functional |
| Legacy compatibility | Visit old draft URL and call old list/edit/approve/discard endpoints | UI redirects to Leads; APIs return normal 404; historical rows unchanged |

Use controlled synthetic-provider responses to test deterministic errors. UI cancellation is not proof that the remote provider was never contacted or that quota was refunded. Test mocks and real provider content separately.

## 5. Persistence, Privacy and Router Regression
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Inspect the isolated test DB before/after generation: only quota metadata may be added. Verify unchanged historical `email_drafts`, audit content and Lead/course/task/appointment/stage/registration rows; include the legacy PATCH route in the audit-leak check. Check application logs, SDK debug output, browser storage and response headers for unwanted retained draft/feedback/contact/key values using distinctive synthetic sentinel strings.

Inspect captured provider calls to verify the explicit whitelist, sanitized current draft/feedback and absence of raw contact/credential fields. These checks validate the designed cases and do not prove that arbitrary free text or AI output is perfectly safe/accurate. Human review of the known content facts remains part of functional acceptance.

For the data-router conversion, exercise every preserved route/protection pattern: sign-in, refresh, direct Lead deep link, Lead list/detail/edit, pipeline, course, task, appointment, enrollment and role-restricted staff/audit routes. Confirm no double-router root and no blocked forced-login redirect. Browser-native unload warnings may use browser-defined wording and may be suppressed without prior interaction; do not claim custom text is guaranteed.

## 6. Separate Live Synthetic Check
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

After a later authorized live test, configure the key locally and explicitly choose live mode. Use synthetic Lead/course/appointment facts, generate/rewrite a bounded number of examples, record latency and manually assess subject/body, language, tone, purpose and factual accuracy. Verify `mode: live`; record failures and provider limitations. Never include a key, contact records or raw provider payload in evidence.

Mock success, a frontend build or a schema test is not live-provider acceptance. If no live call was performed, record **NOT RUN** with the reason. This planning authorization does not execute any live call.

## 7. Evidence and Handoff
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Prepare at least ten reviewed F09 functional cases with exact steps and expected criteria, covering all twenty specification acceptance scenarios through a coverage map. More than ten cases may be needed. Record each run's date, build/commit, environment/mode, actual result and Pass/Fail. Link each failure to a bug ID, severity, reproduction steps, expected/actual behavior, status and retest result; preserve the original failure history.

Send F09 results to Nguyen Quang Huy for review/test-summary consolidation and record the separate F06 regression findings. An attribution line names the assigned reviewer; it does not certify completion of their review. The later tasks phase should assign concrete implementation and evidence work from this guide after Ly approves that next file change.
