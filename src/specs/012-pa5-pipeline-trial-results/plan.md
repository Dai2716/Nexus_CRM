# Implementation Plan: PA5 F04 Pipeline and Trial Results

**Spec**: [spec.md](spec.md) | **Scope baseline**: [scope.md](scope.md) | **API proposal**: [contracts/pipeline-trial-results-api.md](contracts/pipeline-trial-results-api.md)

## Components

| Area | Planned work |
|---|---|
| Database | Add migration for assessment result persistence, constraints, appointment uniqueness and version metadata |
| Stage workflow | Preserve existing `lead-stage.service.js` policy; verify history and conflict behavior |
| Results | Add result service for scoped create/edit, appointment state validation, audit/timeline transaction and assessed-level resolver |
| Routes | Add scoped result read/create/update routes; preserve existing stage API |
| Lead detail | Include result data with appointments and provide record/edit experience |
| Pipeline | Replace or clearly separate the enrollment board from the canonical Lead pipeline |
| Verification | Add acceptance coverage for stage rules, result validation/lifecycle/scope/concurrency, F05 resolver, and UI behavior |

## Technical constraints

1. Reuse existing JavaScript ESM, Express, PostgreSQL, Zod and React stack.
2. Keep all authorization and scope checks on the server.
3. Result, appointment completion, timeline activity and audit are one transaction.
4. Use a database uniqueness constraint plus service checks to prevent duplicate results.
5. Use version-based optimistic concurrency for edits.
6. Stage changes remain independent of result creation; F07 owns transition into `enrolled`.
7. Confirm migration numbering against the current branch before implementation.

## Risks and dependencies

- `crm.routes.js`, Lead detail UI, and Lead detail service are shared integration points.
- Migration numbering can change as other PA5 work lands.
- UC-002's 403 exception and existing 404 scope hiding need an explicit decision.
- F05 requires a stable latest-assessed-level query from F04.
- Pipeline UI decision must avoid conflating Leads with enrollments.
