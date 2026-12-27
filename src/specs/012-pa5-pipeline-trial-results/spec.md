# Feature Specification: Lead Pipeline and Placement / Trial Results

**Feature**: `012-pa5-pipeline-trial-results`  
**Status**: Implemented; verification evidence recorded. Owner review of the data/API decisions remains pending.
**Traceability**: PA5 F04; UC-001 Stage Transitions, UC-002 Placement/Trial Results, UC-003 Pipeline History; FR-026  
**Source baseline**: [PA5 baseline and decisions](../../docs/management/PAs/PA5/PA5_Baseline_and_Decisions.md) and [F04 discovery](../../docs/management/PAs/PA5/PA5_F04_Discovery.md)

## Scope and authority

This package specifies PA5 F04 based on the current implementation discovery and the existing PA3 use-case materials. The PA3 UC-002 result specification and existing PA3/PA4 lead rules are the behavioral authority. The PA5 baseline's design decisions are proposals for review, not recorded approvals. Do not infer approval from this draft.

F04 covers canonical Lead stages and their history, recording/editing placement or trial outcomes on eligible appointments, and viewing Lead stage history. It does not convert the legacy enrollment board into a Lead pipeline by reusing enrollment stages. Existing Lead stage services and history are present; the `/pipeline` page still displays the enrollment board.

## User stories and acceptance

### US1: Move a Lead through the admissions stages (UC-001)

- AC-101: Authorized Counselor/Manager can request a permitted transition among `new`, `contacted`, `consulting`, `trial`, `enrolled`, and `lost`; server policy remains authoritative.
- AC-102: A transition outside the matrix is rejected without changing the Lead or history.
- AC-103: Moving to `lost`, and reopening `lost` to `new`, requires a reason. Reopening is Manager-only.
- AC-104: `enrolled` is terminal. A direct stage request to `enrolled` is rejected; successful F07 class registration is the only transition into it. Registration cancellation does not reverse it.
- AC-105: Archived Leads cannot be moved. Stale `expected_version` requests return conflict and do not write history.
- AC-106: A successful move updates Lead stage/version, appends immutable stage history, and audits the change atomically.
- AC-107: Lead access and write scope are checked server-side; unauthorized or out-of-scope requests disclose no protected Lead data.
- AC-108: The Lead pipeline presentation uses Lead stages and Lead records. It must not present the legacy enrollment board as the F04 Lead pipeline.

### US2: Record or edit placement / trial results (UC-002)

- AC-201: An authorized Counselor can record or edit a result for an owned Lead; a Manager can view/edit within team scope. Scope is enforced server-side.
- AC-202: Result is linked to one Lead and one appointment whose type is `placement_test` or `trial_class`.
- AC-203: Appointment must be `scheduled` and its start time must have arrived. A cancelled appointment cannot receive a result. An already completed appointment opens its existing result for authorized editing and cannot create a duplicate.
- AC-204: Score/outcome and assessed proficiency/recommended level are required. Evaluator comments and internal admissions recommendations are optional.
- AC-205: Score is numeric, non-negative, and within the supplied assessment scale. Scale/maximum is retained and shown; no universal score ceiling is assumed.
- AC-206: First save creates the result, marks the appointment `completed`, adds the Lead timeline entry, and writes audit data in one transaction. Any failure rolls back the entire operation.
- AC-207: Editing an existing result uses optimistic concurrency. A stale version returns `409 Conflict`, leaves data unchanged, and allows the user to reload current values.
- AC-208: Submitting again cannot create another result for that appointment. No hard-delete operation is exposed.
- AC-209: Recording/editing a result does not change the Lead stage. F07 registration remains the only path to `enrolled`.
- AC-210: A result save error preserves entered values for retry; successful save refreshes the appointment and result view.

### US3: View Lead pipeline history (UC-003)

- AC-301: Authorized Lead detail includes stage history in chronological order with from/to stage, actor, time, and any reason.
- AC-302: History is append-only and reflects successful stage changes only; rejected or rolled-back changes are absent.
- AC-303: History reads obey Lead scope and do not expose records outside the actor's access.

## Stage transition matrix

| Current | Allowed next stages |
|---|---|
| `new` | `contacted`, `lost` |
| `contacted` | `consulting`, `lost` |
| `consulting` | `trial`, `enrolled` via F07 only, `lost` |
| `trial` | `enrolled` via F07 only, `lost` |
| `lost` | `new` (Manager only; reason required) |
| `enrolled` | none |

## Out of scope

Appointment scheduling/cancellation policy beyond the eligibility checks needed here; enrollment and seat-capacity behavior; automatic stage changes from assessment results; deleting results; changes to PA3 specification folder `006-pa3-lead-management`.

## Open review items

- Owner review remains pending for the proposed result data contract and single-result-per-appointment rule. The implemented contract is documented in the migration, service, and API behavior.
- Owner review remains pending for the implemented result API and duplicate/stale conflict behavior (`409` responses).
- Resolved: `/pipeline` now presents Lead-based cards; UI alignment evidence is recorded in `docs/management/PAs/PA5/A_Testing/UI_Regression_Results.md`.
- Resolved for implementation: unauthorized and out-of-scope access is denied without disclosure; inaccessible Leads use the existing `404` scope-hiding behavior. See `docs/management/PAs/PA5/A_Testing/F04_Bug_Report.md` and the F04 execution record.
