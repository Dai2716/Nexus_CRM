# Tasks: PA5 F04 Pipeline and Trial Results

Tasks are implementation work items, not claims that work or tests have been completed.

## Foundation and stage workflow

- [ ] T001 Confirm open review items in `spec.md` and freeze the API/data contract.
- [ ] T002 Verify canonical stage transitions, lost reasons, reopening permissions, archived Lead rejection, and stale-version behavior.
- [ ] T003 Verify stage history and audit writes are atomic and append-only.
- [ ] T004 Decide and implement the `/pipeline` Lead pipeline versus legacy enrollment board presentation.

## Placement / trial results

- [ ] T005 Add result migration with org/Lead/appointment integrity, one-result-per-appointment constraint, validation support, and version metadata.
- [ ] T006 Add result service for scoped create/edit and appointment eligibility checks.
- [ ] T007 Make result save, appointment completion, timeline activity, and audit atomic.
- [ ] T008 Add scoped result API and stale/duplicate conflict responses.
- [ ] T009 Include current results in Lead detail and implement record/edit UI with validation and retry states.
- [ ] T010 Add F05 assessed-level resolver for the latest completed result.

## Acceptance verification

- [ ] T011 Verify role and scope cases for Counselor, Manager, former owner, unassigned Lead, and inaccessible Lead.
- [ ] T012 Verify score, required-field, appointment-state, duplicate, concurrency, and transaction rollback cases.
- [ ] T013 Verify stage transition matrix, terminal `enrolled`, F07-only enrollment, and history rendering.
- [ ] T014 Verify F05 query returns latest recommended level or missing/null.
- [ ] T015 Record implementation and verification results in `verification.md`.
