# Verification: AI Email Draft Assistant
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**Date**: 2026-12-12

**Branch**: `trucly/pa5`; implementation started from commit `60f2f25` (`tạo task`). Results refer to the uncommitted T002 working tree, not a later published build. Human review completion is not inferred from the attribution.

## Scope and Existing-Code Inspection
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Ly authorized T002 implementation and requested an existing-code check first. Searches of `src/backend/src` and `src/backend/tests` found the legacy inline validation in [ai.routes.js](../../backend/src/modules/ai/ai.routes.js), but no reusable F09 request/output schema module or F09 unit suite matching the new contract. Existing code uses Zod and Node's built-in test runner; both are reused without dependency changes.

T002 adds [email-draft.schema.js](../../backend/src/modules/ai/email-draft.schema.js) and [ai-email.test.js](../../backend/tests/unit/ai-email.test.js), and updates [tasks.md](tasks.md). The module is not yet imported by the API; current endpoint behavior is unchanged. The module imports only Zod and does not load the database, environment or provider SDK. The tests use existing error middleware for a public validation-error envelope check, with synthetic configuration.

The built-in quality checklist was inspected read-only: 21 checked items, zero unchecked. No extensions hook configuration exists. Bash/pointer-writing setup was not run; the feature directory is selected explicitly. Ignore rules already cover node_modules, local .env, dist, coverage and logs. The current active BACKEND_WORKLOG.md is absent; this feature verification records the work without modifying a historical source-snapshot worklog.

## Implemented Validation and Coverage
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

| Contract behavior | Implemented/checks |
|---|---|
| Options | All three operations, four purposes, vi/en and professional/friendly combinations; explicit disabled/mock/live mode enum; no silent defaults/coercion |
| Identifiers/query | UUID strings for Lead/course/appointment; context query requires only one leadId and rejects array/repeated/unknown fields |
| Appointment rules | Required for appointment confirmation/trial reminder; forbidden for consultation/follow-up |
| Rewrite rules | Current subject/body required for rewrite; currentDraft/feedback forbidden for generate/regenerate, including explicitly undefined keys in direct JavaScript input |
| Strict shape | Reject unknown root/nested fields, stored-row metadata, legacy studentId/notes and identity/context overrides |
| Draft preservation | Preserve original subject/body whitespace and body line breaks; reject whitespace-only text and CR/LF anywhere in subject; parsing does not mutate manual draft/input |
| Bounds | Exactly 200/8,000 UTF-16 units accepted, next unit rejected; supplementary Unicode boundaries covered; optional feedback trimmed and limited to 1,000 units without truncation |
| Output shape | Strict nonblank bounded subject/body only; JSON extraction, provider stop reasons and content sanitization belong to later tasks |
| Public errors | Existing error middleware returns fixed validation messages/field paths; synthetic submitted values and unknown property names do not appear in the response |

These checks cover T002's AC-102/104/105/202/203 schema aspects and F09-FR-003/007/009 shape constraints. Schema acceptance does not prove current authorization, resource existence/associations, safe provider content or functional generation. Those remain T003 onward.

## Exact Commands and Results
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

Environment used: Windows PowerShell, Node.js `v26.13.1`, existing installed dependencies. Runtime version is recorded as observed, not selected as a new project requirement. Backend command working directory: `D:\IntroSE\Nexus_CRM\src\backend`.

Focused command, before and after implementation:

```powershell
$env:NODE_ENV = 'test'; $env:DATABASE_URL = 'postgres://unit:synthetic@127.0.0.1:9/nexus_unit_test'; $env:JWT_SECRET = 'synthetic-test-secret-at-least-32-characters'; $env:ANTHROPIC_API_KEY = ''; node --test tests/unit/ai-email.test.js
```

All values above are synthetic test configuration. The unusable loopback database target is intentional; F09 schema tests perform no database query. No live key is loaded for generation and no provider call occurs.

| Command/check | Result | Evidence/limit |
|---|---|---|
| Focused F09 command before schema creation | Expected RED | Exit 1, ERR_MODULE_NOT_FOUND for email-draft.schema.js; the test file existed and the schema did not |
| Same focused F09 command after implementation | PASS | Exit 0; 18 tests, 18 pass, 0 fail, 0 skipped/cancelled |
| `npm run test:unit` | FAIL overall | Exit 1; 40 tests, 39 pass, 1 fail, 0 skipped/cancelled; all 18 F09 tests pass |
| `node --check src/modules/ai/email-draft.schema.js` | PASS | Syntax check only |
| `node --check tests/unit/ai-email.test.js` | PASS | Syntax check only |
| `git diff --check` | PASS | Tracked diff whitespace check; new files are also checked before handoff |

The full-suite failure is `SIGTERM drains the actual server process and exits cleanly`, in [runtime.test.js](../../backend/tests/unit/runtime.test.js), declaration at line 85 and assertion at line 102: expected process exit 0, actual null. The [existing PA5 handoff](../../../docs/management/PAs/PA5/M1_M2_Ly_PR_Handoff.md) already records the same actual-process SIGTERM failure before this change. That file and the runtime implementation/test were not modified by T002. No passing full-suite result is claimed and no unrelated expectation is weakened.

## T001 Prerequisite Status
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

**T001 remains blocked/uncompleted.** Read-only inspection found both `0012_course_catalog_intakes.sql` and `0012_public_staff_registration.sql`. [migration-runner.js](../../backend/src/db/migration-runner.js) rejects duplicate version prefixes. A dedicated marked test DB has not been verified; `TEST_DATABASE_URL` was absent from the inspected shell session. This is not proof that PostgreSQL is absent or unavailable elsewhere.

Integration owners must resolve the migration sequence with knowledge of applied history, and a dedicated marked loopback test database must be verified before T008/T011/T019 database checks. No historical migration file, schema checksum, shared data or environment file is changed by this work. T002 has no database dependency and is complete within its bounded scope.

## Checks Not Performed and Next Work
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Codex under user direction

- Integration/migration execution: **NOT RUN**, T001 gate unresolved; no test fixtures or database writes.
- Frontend build/browser/manual cases: **NOT RUN**, no frontend code changed and the new schema is not connected to the UI/API.
- Mock-provider or live-provider acceptance: **NOT RUN**; provider mode selection/adapter begins with T003, and live calls require separate authorization.
- Full F09 functional acceptance: **NOT COMPLETE**; only T002 is checked in tasks.md.
- Commit/push/external handoff: **NOT PERFORMED**; Ly retains control of commits and sharing.

Next implementation task is T003 (explicit provider modes and adapter seam). T004 later supplies full provider deadlines/response extraction, and T009 wires the schemas into actual endpoints. Preserve the distinction between implemented schemas and still-legacy API behavior during review.
