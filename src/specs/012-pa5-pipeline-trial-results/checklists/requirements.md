# Requirements Review Checklist: PA5 F04

**Purpose**: Track requirement completeness and review; checked items do not imply implementation.

## Scope and traceability

- [x] Covers F04/UC-001, UC-002 and UC-003 based on baseline and discovery.
- [x] Distinguishes existing Lead pipeline from legacy enrollment board.
- [x] Identifies F05 assessed-level dependency.
- [ ] Confirm final PA5 FR and decision identifiers with project owners.

## Behavior and access

- [x] Defines canonical stages, transition matrix, lost reason, terminal enrollment and F07 boundary.
- [x] Defines appointment eligibility and result requirements.
- [x] Defines Counselor ownership and Manager team-scope enforcement.
- [ ] Resolve UC-002 403 wording versus existing 404 scope-hiding contract.

## Persistence and failure behavior

- [x] Requires atomic appointment/result/timeline/audit write.
- [x] Requires duplicate protection and stale edit conflict behavior.
- [x] States that result writes do not change Lead stage.
- [ ] Review proposed result schema, scale metadata, and one-current-result rule.
- [ ] Review API routes and error contract.
