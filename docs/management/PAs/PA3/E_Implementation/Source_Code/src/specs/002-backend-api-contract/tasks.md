# Tasks: Backend API contract

BE-03 only; paths repository-relative. Spec/plan/research/model/contract are the inputs.

## Phase 1 — Setup
- [x] T001 Create and populate src/specs/002-backend-api-contract/spec.md and plan.md from installed workflow (FR-001–006 context).

## Phase 2 — Foundation
- [x] T002 Record source/naming/architecture decisions in src/specs/002-backend-api-contract/research.md and data-model.md (FR-001/004/005).

## Phase 3 — US1: client conventions (MVP)
Independent check: examples define success and distinct validation/auth/permission/scope/conflict handling.
- [x] T003 [US1] Write common/paging/auth/error rules and JSON examples in src/specs/002-backend-api-contract/contracts/api.md (FR-001–003).

## Phase 4 — US2: resource traceability
Independent check: source-present groups match code; targets and client changes have BE task owners.
- [x] T004 [US2] Add resource/schema/status/frontend table in src/specs/002-backend-api-contract/contracts/api.md; link docs/backend/API_CONTRACT.md and src/specs/ROADMAP.md (FR-004).

## Phase 5 — US3: organization and NFR
Independent check: approved numerical targets and route/service/DB responsibilities are explicit.
- [x] T005 [US3] Add architecture/NFR sections to src/specs/002-backend-api-contract/contracts/api.md (FR-005/006).

## Phase 6 — Verification/handoff
- [x] T006 Validate src/specs/002-backend-api-contract/ artifacts with consistency review, local-link/JSON/source-preservation checks; record guidance in quickstart.md/checklists/requirements.md (FR-001–006).
- [x] T007 Update BACKEND_WORKLOG.md with BE-02 acceptance, BE-03 evidence and NFR approval, then stop (FR-004/006).

## Dependencies and delivery
T001 -> T002 -> T003 -> T004 -> T005 -> T006 -> T007.
US1 is the MVP; add US2/US3 before final handoff. All contract sections share one file, so authoring is
sequential. Optional parallel review examples: US1 JSON validation against US2 source mapping;
US3 NFR comparison against user approval. No delegated work is required.
Checkboxes describe authored/verified work, not user acceptance or runtime test execution.
