# Implementation Plan: PA4 Lead Interaction Logging and Timeline

**Branch**: `codex/f06-uc001-speckit` | **Date**: 2026-11-27 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification at `src/specs/009-pa4-lead-interactions/spec.md`

## Summary

Deliver PA4 F06/UC-001 by reconciling the Lead interaction API, persistence, audit behavior, and Lead detail timeline against the approved use case. Reuse the existing `activities` history and audit facilities; do not add schema or broaden Lead role access. Add generated acceptance cases and verify each user journey using the repo's unit, integration, and UI checks where the local environment allows.

## Technical Context

**Language/Version**: JavaScript ESM; repository Node runtime (see `src/backend/package.json` and frontend package configuration)

**Primary Dependencies**: Express, `pg`, Zod; existing React frontend and API client

**Storage**: PostgreSQL; existing `activities`, `leads`, `users`, `audit_logs`, and `lead_assignment_history` tables

**Testing**: Node built-in test runner; backend unit and PostgreSQL integration suites; frontend build/manual browser acceptance where available

**Target Platform**: Web application, browser client plus Express API

**Project Type**: Full-stack web application (backend and frontend live under `src/`)

**Performance Goals**: Timeline is returned in one request and sorted newest first; no new latency target is defined by the approved UC.

**Constraints**: Enforce org and Lead scope server-side; only Counselor and Manager for this Lead workflow; keep activity and audit writes atomic; timezone Asia/Ho_Chi_Minh; summary 1–2,000 trimmed characters; append-only; no schema change unless an existing gap is proven; preserve existing language selection, stage history, and assignment history.

**Scale/Scope**: One organization; per-Lead interaction timeline; three interaction types; one feature task (PA4 SCRUM-65).

## Constitution Check

- **Approved scope and traceability — PASS**: PA4 SCRUM-65 maps to PA3 F06/UC-001 and DEC-02; the detailed source is linked from the spec.
- **Authorization and data boundaries — PASS**: Server validates signed-in role, org, Lead scope, and archived status; client-supplied author is not trusted. Admin remains in the product, but is not authorized for this Lead workflow.
- **Transactional invariants — PASS**: Activity and audit event use the existing database transaction pattern; test rollback behavior.
- **Evidence-based verification — PASS WITH ENVIRONMENT NOTE**: Run safe unit tests and, when an isolated test database is configured, integration tests. Record any unavailable database/browser checks as NOT RUN with reason.
- **Existing stack and minimal change — PASS**: JavaScript ESM / Express / pg / React; reuse schema and dependencies.

## Research Decisions

See [research.md](research.md). No unresolved business clarification remains. The approved UC and existing schema are sufficiently specific for this feature.

## Design

See [data-model.md](data-model.md), [contracts/lead-interactions-api.md](contracts/lead-interactions-api.md), and [quickstart.md](quickstart.md).

### Design decisions

1. Map Lead interaction records to existing `activities` rows (`lead_id`, `user_id`, `type`, `subject`, `content`, `occurred_at`); do not create a separate `interactions` table or migration.
2. Keep the specialized Lead interactions read/create operations under the Lead resource. Shared activity operations remain append-only and cannot create, edit, or delete Lead interaction records through a bypass.
3. Derive author from the authenticated session; enforce role, org, Lead scope, and archived state in the backend on every request.
4. Record the activity plus `interaction.create` audit event in one transaction; render timestamps in the app's HCM timezone.
5. Preserve existing UI language selection and stage/assignment histories.

## Project Structure

```text
src/
├── backend/
│   ├── src/modules/crm/
│   │   ├── crm.routes.js
│   │   ├── lead-interaction.service.js
│   │   └── lead-policy.js
│   └── tests/
│       ├── unit/
│       └── integration/lead-interactions.test.js
├── frontend/src/
│   ├── pages/pages.jsx
│   ├── i18n.jsx
│   └── index.css
└── specs/009-pa4-lead-interactions/
    ├── spec.md
    ├── plan.md
    ├── tasks.md
    ├── research.md
    ├── data-model.md
    ├── quickstart.md
    ├── test-cases.md
    └── contracts/lead-interactions-api.md
```

**Structure Decision**: Use the existing full-stack monorepo modules and integration test layout. Only touch the paths needed to close verified acceptance gaps; do not move files or reinitialize dependencies.

## Verification Strategy

- Use the generated cases in `test-cases.md` as the acceptance matrix.
- Write/update backend tests before corresponding implementation changes.
- Run `git diff --check`, Node syntax checks, backend unit tests, and the isolated integration suite when `TEST_DATABASE_URL` plus a safe test database are available.
- Run the frontend build if dependencies are available; manually confirm timeline create/read/error/permission states in a running app if the environment supports it.
- Record exact commands and PASS/FAIL/NOT RUN evidence in `verification.md` or the PA4 worklog after implementation.

## Open Questions

None. Existing project policy and the approved UC settle actor scope, data behavior, and the timezone. Any behavior change beyond this scope requires a recorded project decision.
