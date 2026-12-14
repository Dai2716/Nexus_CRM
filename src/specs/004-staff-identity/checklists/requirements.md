# Specification Quality Checklist: Staff identity foundation

Feature: [spec](../spec.md). Reviewed 2026-10-04 before planning.

- [x] Outcomes, actors and acceptance scenarios are stated; all mandatory sections are complete.
- [x] FR-001–011 are testable, bounded to BE-07–10, with edge cases and explicit assumptions.
- [x] SC-001–005 are measurable; implementation design is kept in plan/data model.
- [x] Dependencies and login/session enforcement and future permission scope are explicit; no unresolved clarification.

Extension reviewed 2026-10-05: US4–6/SC4–5 and login/rate/lifecycle/CSRF defaults explicitly bounded.

## PA5 F02 extension routing (2026-12-12)

- [x] Administrator organization scope, Manager read-only history after disbandment, immutable
  Team ID, and atomic disbandment outcomes are recorded in the F02 extension.
- [x] Ownership boundaries link F02 to F03 Lead `team_id` and Feature 012 request-state rules.
- [x] Final snapshot is one dedicated row per team with timestamp and structured payload; no
  time series is retained.
- [x] F03 legacy Lead `team_id` policy is aligned: evidence-only backfill, unresolved rows remain
  unmapped until approved mapping before full scope, and no default-team assignment.
- [ ] Review and approve actual row-level legacy mappings before enabling full F03 team scope.
- [x] PA5 F02 implementation plan records schema, Admin operations, atomic disband sequence, and
  verification gates.
- [x] PA5 F02 task decomposition includes Admin CRUD, snapshot, atomic disband, role/scope, and
  cross-feature dependencies without assigning a BE task ID.
- [x] Align F02 with F01/UC-005: disbanding deactivates affected Counselors and clears their team
  atomically; the existing active-Counselor team constraint remains unchanged. Rejoining an active
  team requires a new request and same-team Manager approval.
- [ ] PA5 F02 implementation remains pending; no BE task ID is assigned.
