# Tasks: Backend specification workflow

BE-02 only. Paths are repository-relative. Input: spec.md, plan.md, research.md, data-model.md.
Checkboxes record completed setup work after verification; user acceptance/teammate review is tracked in the worklog.

## Phase 1 — Setup
- [x] T001 Initialize bundled Codex/sh infrastructure in src/.specify/ and src/.agents/ without altering src/backend/ or src/frontend/.

## Phase 2 — Foundation
- [x] T002 Resolve installed templates and write feature context in src/specs/001-backend-spec-workflow/spec.md and plan.md.

## Phase 3 — US1: governing rules (MVP)
Independent check: one active constitution links to approved DEC rules.
- [x] T003 [US1] Replace template placeholders with constitution v1.0.0 in src/.specify/memory/constitution.md.

## Phase 4 — US2: reproducible feature workflow
Independent check: explicit feature selection resolves spec/plan/tasks under src.
- [x] T004 [US2] Record installed workflow decisions and artifact model in src/specs/001-backend-spec-workflow/research.md and data-model.md.
- [x] T005 [US2] Document skill sequence, branch separation and fresh-checkout selection in src/specs/README.md and specs/001-backend-spec-workflow/quickstart.md (both under src/).
- [x] T006 [US2] Validate spec quality and required artifacts in src/specs/001-backend-spec-workflow/checklists/requirements.md and tasks.md.

## Phase 5 — US3: roadmap traceability
Independent check: all BE-00–58 IDs appear once with exact contract dependencies.
- [x] T007 [US3] Map accepted, generated and planned destinations in src/specs/ROADMAP.md.

## Phase 6 — Verification and handoff
- [x] T008 Run script syntax, JSON/link/placeholder checks, roadmap comparison and source-preservation checks; record results in BACKEND_WORKLOG.md.
- [x] T009 Update current progress in BACKEND_WORKLOG.md and stop for BE-02 review without starting BE-03 or pushing.

## Dependencies and execution
T001 -> T002 -> T003 -> T004 -> T005 -> T006 -> T007 -> T008 -> T009.
After foundation, US1 and US3 authoring can be independent; US2 documents the resulting workflow.
Parallel examples are optional: review US1 principles against requirements while checking US3 ID/dependency mapping;
review US2 skill discovery separately from script syntax. No agents or parallel tasks are required.
MVP: US1. Deliver US2 and US3 incrementally, then verify once and hand off this BE task.
