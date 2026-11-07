# PA3 Functional Group Implementation

Prepared with Codex assistance for the Nexus CRM project. Team author, reviewer, and editor sign-off remain pending; no reviewer approval is claimed here.

## Selected functional group

- **Functional group:** Lead Management and Handover.
- **Use cases:** UC-LM-01 Create Lead; UC-LM-02 View Lead List; UC-LM-03 View Lead Detail; UC-LM-04 Edit Lead; UC-LM-06 Archive Lead; UC-LM-07 Quick Search; UC-LM-08 Assign/Reassign Leads. The implementation’s internal `UC-LM-05` stage-update path maps to the single active PA3 use case F04/UC-001; it is not a separate F03 use case. Lead intake is manual through F03/UC-001; bulk CSV/XLSX import is outside the approved PA3 scope.
- **Source location:** Backend CRM routes and services: `src/backend/src/modules/crm/`; database migrations: `src/backend/src/db/migrations/`; frontend page implementation: `src/frontend/src/pages/pages.jsx`; integration tests: `src/backend/tests/integration/`.
- **Technology stack:** React 18 and Vite 5 frontend; Node.js 22 and Express 4 backend; PostgreSQL 16 persistence (`pg` client). The recorded verification ran in disposable Docker containers on Linux, with Docker accessed through WSL2 from Windows.

## Work that was run

The recorded outcomes below are from the feature's [verification record](../../../../../src/specs/006-pa3-lead-management/verification.md):

- **Recorded UC-LM-01–08 API acceptance:** [Focused CRM integration test](../../../../../src/backend/tests/integration/lead-management.test.js) passed (1/1). It exercises the core API journeys, role and scope boundaries, and persistence behaviors described in the verification record. This is API integration coverage; browser-driven UI behavior was not verified.
- **Backend integration suite:** Passed 31/31 after the CRM acceptance case was added. The earlier 30-test suite also passed twice.
- **Backend unit suite:** Incomplete, 12/13. The server shutdown test timed out waiting for its child process startup line, including on an extended diagnostic run.
- **Frontend production build:** `vite build` passed in an isolated Node.js 22 container using a temporary source copy.
- **Create/list performance (SC-002):** With 1,000 synthetic active leads and 25 sequential HTTP samples per operation, [benchmark-leads.js](../../../../../src/backend/scripts/benchmark-leads.js) recorded create p95 of 28.82 ms and list p95 of 20.53 ms.
- **Bulk assignment and persistence (SC-005):** [benchmark-bulk-assignment.js](../../../../../src/backend/scripts/benchmark-bulk-assignment.js) ran ten sequential requests assigning 50 leads each. p95 was 620.53 ms; after each batch, PostgreSQL checks confirmed 50 updated owners/versions, assignment-history rows, audit rows, delivered outbox rows, and in-app notifications. The captured results are in [bulk-assignment-benchmark.json](Evidence/bulk-assignment-benchmark.json).
- **Limits:** Performance runs were local and sequential, with no concurrent load. They are not production capacity results. Frontend build success does not establish browser UI behavior. The Docker harness required temporary LF-normalized copies; the tracked harness was left unchanged.

## Spec Kit workflow artifacts

The 006 artifacts remain at their canonical repository paths. The table below lists the canonical paths and evidence status; no duplicate copies are maintained here.

| Artifact | Repository path | Status |
|---|---|---|
| Specification | `src/specs/006-pa3-lead-management/spec.md` | Defines UC-LM-01–08 and acceptance criteria for the approved manual-intake scope. |
| Plan | `src/specs/006-pa3-lead-management/plan.md` | Implementation plan for the current application. |
| Tasks | `src/specs/006-pa3-lead-management/tasks.md` | T001–T046 complete; T047 deferred until submission preparation. |
| Research | `src/specs/006-pa3-lead-management/research.md` | Recorded technology and implementation research. |
| Data model | `src/specs/006-pa3-lead-management/data-model.md` | Persistence model and migration design. |
| API contract | `src/specs/006-pa3-lead-management/contracts/lead-api.md` | Lead workflow API behavior. |
| Requirements checklist | `src/specs/006-pa3-lead-management/checklists/requirements.md` | Requirements review checklist. |
| Quickstart | `src/specs/006-pa3-lead-management/quickstart.md` | Local workflow instructions. |
| Design decisions | `src/specs/006-pa3-lead-management/attention.md` | Resolved decisions and remaining submission-phase items. |
| Verification | `src/specs/006-pa3-lead-management/verification.md` | Actual test and performance outcomes, including limitations. |

## Demo script and video

- **Narrated demo script (Vietnamese):** [FG3_Demo_Script_VI.md](FG3_Demo_Script_VI.md)
- **Demonstrated flow:** Covers all eight UC-LM use cases in order.

## Demo video

- **YouTube link:** Not supplied; demo capture and link are deferred until submission preparation.
- **Narrators / presenters:** Not supplied.
- **Demonstrated flow:** Pending a recorded and reviewed demo.

## Source packaging checklist

- [x] Frontend, backend/logic, persistence migrations, and integration tests are present in the repository.
- [x] Spec Kit specifications, plan, tasks, and supporting artifacts are indexed at their repository paths.
- [ ] Confirm the submission archive excludes `node_modules`, virtual environments, and generated build artifacts.
- [ ] Complete a team-reviewed secrets/credentials check for the submission archive during submission preparation.
