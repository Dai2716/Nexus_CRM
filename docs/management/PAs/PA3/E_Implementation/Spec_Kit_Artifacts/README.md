# Spec Kit Artifacts — PA3 Lead Management

The files below are the canonical 006 artifacts in `src/specs/006-pa3-lead-management/`. This index records their exact repository paths; it does not duplicate them.

| Artifact | Exact repository path | Status / evidence |
|---|---|---|
| Feature specification | [`spec.md`](../../../../../../src/specs/006-pa3-lead-management/spec.md) | Defines UC-LM-01–08; recorded API acceptance outcomes are in verification.md. |
| Implementation plan | [`plan.md`](../../../../../../src/specs/006-pa3-lead-management/plan.md) | Current application implementation plan. |
| Task tracking | [`tasks.md`](../../../../../../src/specs/006-pa3-lead-management/tasks.md) | T001–T046 complete; T047 deferred until submission preparation. |
| Research | [`research.md`](../../../../../../src/specs/006-pa3-lead-management/research.md) | Technology and implementation research. |
| Data model | [`data-model.md`](../../../../../../src/specs/006-pa3-lead-management/data-model.md) | Persistence and migration design. |
| API contract | [`lead-api.md`](../../../../../../src/specs/006-pa3-lead-management/contracts/lead-api.md) | Lead workflow API behavior. |
| Requirements checklist | [`requirements.md`](../../../../../../src/specs/006-pa3-lead-management/checklists/requirements.md) | Requirements review checklist. |
| Quickstart | [`quickstart.md`](../../../../../../src/specs/006-pa3-lead-management/quickstart.md) | Local workflow instructions. |
| Design decisions | [`attention.md`](../../../../../../src/specs/006-pa3-lead-management/attention.md) | Resolved design choices and submission-phase items. |
| Verification record | [`verification.md`](../../../../../../src/specs/006-pa3-lead-management/verification.md) | Recorded integration tests, frontend build, performance results, and limitations. |
| CRM integration acceptance test | [`lead-management.test.js`](../../../../../../src/backend/tests/integration/lead-management.test.js) | Focused UC-LM-01–08 API acceptance case passed 1/1. |
| Lead performance benchmark | [`benchmark-leads.js`](../../../../../../src/backend/scripts/benchmark-leads.js) | Sequential create/list measurements summarized in verification.md. |
| Bulk assignment benchmark | [`benchmark-bulk-assignment.js`](../../../../../../src/backend/scripts/benchmark-bulk-assignment.js) | Repeatable isolated Docker benchmark; sequential requests. |
| Captured bulk benchmark evidence | [`bulk-assignment-benchmark.json`](../Evidence/bulk-assignment-benchmark.json) | Runtime measurements and per-batch persistence checks. |
| English UC-LM-08 | [`UC-LM-08_Assign_Reassign_Leads_EN.md`](../../D_Use_Case_Specifications/UC-LM-08_Assign_Reassign_Leads_EN.md) | English translation for PA3 packaging; editable SVG prototype evidence was accepted by user decision. |
