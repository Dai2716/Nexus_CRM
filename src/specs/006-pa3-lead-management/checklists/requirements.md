# Requirements Quality Checklist: PA3 Lead Management

**Purpose**: Reviewer checklist; checked items mean requirement quality is reviewed, not implemented.  
**Created**: 2026-11-05  
**Feature**: [spec.md](../spec.md)

## Scope and traceability

- [x] CHK001 Names the eight included UC-LM use cases; Lead intake is manual.
- [x] CHK002 Maps each use case to a story and functional requirements.
- [x] CHK003 Updates Part C model inventory, diagram, and coverage table to include all eight specifications.
- [x] CHK004 Maps PA3 Vision FR-001–017 to feature FR-001–017 and the eight use cases; final team review remains pending.

## Behavior and authorization

- [x] CHK005 Defines server-enforced role and organization scope.
- [x] CHK006 Reconciles role participation and scope; Admin access to Lead Management is denied.
- [x] CHK007 Approves stage vocabulary, conversion mapping, and archive eligibility.
- [x] CHK008 Defines privacy-safe duplicate warning and explicit confirmation.
- [x] CHK009 Approves open-work transfer and notification behavior.

## Persistence and failure behavior

- [x] CHK010 Requires atomic history for successful stage/assignment and no partial failure state.
- [x] CHK011 Aligns audit transaction/failure behavior with approved contract.
- [x] CHK012 Approves the proposed legacy status mapping; row-count and exceptional-value review remains required before migration.
- [x] CHK013 Resolves single vs multiple course-interest persistence.
- [x] CHK017 F06/UC-003 acceptance scenarios cover scheduling, overlap, invalid interval, scope, save failure, and cancellation from Part D.
- [x] CHK018 Appointment, reminder task, Lead timeline, and audit are specified as one transaction; DEC-09 overlap and timezone behavior are explicit.
- [x] CHK019 Counselor self-assignment and Manager team scope are testable and server-enforced.

## PA3 evidence

- [ ] CHK014 Prototype evidence covers basic/alternate flows and screenshot requirement.
- [ ] CHK015 Part E implementation, acceptance, and demo evidence exists before completion claims.
- [ ] CHK016 Verifies report placeholders, weekly/Jira evidence, AI declaration, Git log, and PDFs before packaging.

## PA5 F03 team-association alignment (2026-12-12)

- [x] Lead team association is distinct from Counselor ownership; Manager scope and F02 disband
  handoff are cross-referenced to Feature 004.
- [x] Feature 005 target model and Feature 006 implementation-facing model require team scope
  independently of owner state; `owner_id = NULL` does not bypass Manager team scope.
- [x] New Lead team association is derived from the authenticated actor's active team; no client
  team override or default-team assignment is permitted.
- [x] Use the approved creator-team, same-team owner assignment/handover, no implicit membership
  move, and F02 disband-clears-team/preserves-owner rules.
- [x] Define safe additive schema and selected legacy-row policy: only reliable historical evidence
  supports backfill; unresolved legacy rows stay unmapped until authorized mapping before full F03
  scope; the current database does not yet persist `leads.team_id`.
- [ ] Review and approve actual row-level legacy mappings before enabling full F03 team scope.
- [x] Coordinate the implementation contract with the atomic F02 disbandment operation; actual
  cross-feature implementation remains pending.
- [x] Confirm F02 owns Counselor deactivation/team clearing while this feature only clears Lead
  `team_id`; active Managers remain attached to the disbanded team for read-only history.
- [x] PA5 F03 implementation sequence records additive persistence, server-derived association,
  scope/handover behavior, and F02 coordination without assigning a BE task ID.
