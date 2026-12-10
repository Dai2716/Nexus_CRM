# F04 Scope Baseline and Discovery

**Source documents**: [PA5 baseline and decisions](../../docs/management/PAs/PA5/PA5_Baseline_and_Decisions.md), [F04 discovery](../../docs/management/PAs/PA5/PA5_F04_Discovery.md).  
**Status**: Discovery snapshot; findings are not fresh test results.

## Baseline findings

| Area | Existing state | Gap / scope |
|---|---|---|
| Lead stage API | `PATCH /api/leads/:id/stage`, transition matrix, version checking and audit/history service exist | Add/verify behaviors against the F04 acceptance criteria |
| Lead detail/history | `GET /api/leads/:id` returns stage history, authorized transitions and appointments | Verify completeness and chronological presentation |
| Pipeline UI | `/pipeline` uses `/enrollments/board/all` and enrollment stage mutations | Replace or clearly separate from a Lead-stage pipeline |
| Appointments | Placement/trial appointment types and lifecycle exist | Result lifecycle must complete the eligible appointment atomically |
| Results | No placement/trial result table/service/UI identified | Add persisted result, API, UI, audit, timeline integration |
| F05 integration | F05 defines a boundary to obtain latest assessed level from F04 | Expose latest completed result's recommended level through a stable query boundary |

## Existing route/service evidence

- Lead stage: `PATCH /api/leads/:id/stage` calls `changeLeadStage`.
- Lead detail: `GET /api/leads/:id` includes `stage_history` and `authorized_actions.stage_transitions`.
- Appointments: `POST /api/leads/:id/appointments` schedules lead appointments.
- Legacy board: `GET /api/enrollments/board/all` and `PATCH /api/enrollments/:id/stage` operate on enrollment data.
- Existing migration `0005` provides append-only `lead_stage_history`; appointment lifecycle is established in `0007` and `0011`.
- No result persistence schema was found in the discovery snapshot.

## Role and scope baseline

Counselors read/write owned Leads. Managers read within team scope and may edit where the Lead is assigned; unassigned Leads have narrower manager capabilities. Former owners are read-only and do not see appointments. F04 result access must reuse the established Lead policy and must be checked on the server.

## Design proposal status

The PA5 baseline proposes one current result per appointment; score value, scale/maximum, recommended level, optional comments/recommendations, optimistic versioning, audit history, and no hard delete. These are captured as proposed implementation choices in this kit and remain pending review where not already specified by UC-002.
