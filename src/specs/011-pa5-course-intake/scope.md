# F05 Scope Baseline and Data Contract

Performed by: Phan Le Thanh Nhan | Reviewed by: Pending (M3) | Edited by: Claude Code under user direction

Baseline: commit `7680e1a`, 2026-12-01. Gaps come from code inspection against the PA3 F05 and PA4 F07 specifications. They are not executed UI results.

## Baseline checks

| Check | Result |
|---|---|
| Backend unit tests | 13/13 passed |
| Backend integration tests (isolated PostgreSQL 16) | 53/53 passed |
| Frontend production build | Passed |

## Gaps

| ID | Use case | Gap | Evidence |
|---|---|---|---|
| G-01 | F05/UC-001 | No program, curriculum, level, duration or version on `courses`. | `0001_legacy_baseline.sql` |
| G-02 | F05/UC-001 | Generic CRUD lets Admin write and hard-delete courses. The specification is Manager-only with no hard delete. A delete also cascades to `lead_courses`. | `crm.routes.js`, `0004` |
| G-03 | F05/UC-001 | No dedicated input validation, stale-version check or shared transaction for save and audit; no management UI. | `crud.js`, `pages.jsx` |
| G-04 | F05/UC-002 | No intake UI. The list API hides closed and cancelled intakes from Managers. | `class-intake.service.js` |
| G-05 | F05/UC-003 | No keyword, level, schedule or start-month search; no search UI. | `class-intake.service.js` |
| G-06 | F05/UC-004 | No suggestion API or UI. | Not present |
| G-07 | F05/UC-004 | Intake schedule is free text and Leads have no availability or assessed level, so two of three rules cannot run. | `0009`, `lead.service.js` |
| G-08 | F05/F07 | Enrollment rejects a course outside recorded interests. A suggestion must not lead to this dead end. | `enrollLeadInClass` |
| G-09 | Demo | The seed service inserts only one synthetic course with no level and no intake. | `seed-service.js` |
| G-10 | F05/UC-004 | A5 requires 403 outside scope, while existing Lead APIs return 404. | `enrollLeadInClass` |

## Data contract

| Item | Contract | Owner |
|---|---|---|
| Level | CEFR `A1`, `A2`, `B1`, `B2`, `C1`, `C2`; exact match | M2 and M3 |
| Course | `program`, `curriculum`, `level`, `duration_weeks`, `version`; `open` = Active, `closed` = Hidden | M2 |
| Intake | `schedule_slots text[]` beside the display-only `schedule` text | M2 |
| Lead availability | `availability_slots text[]`, non-empty when provided | M2, coordinated with Tai (F03) |
| Slot values | `weekday_morning`, `weekday_afternoon`, `weekday_evening`, `weekend_morning`, `weekend_afternoon`, `weekend_evening` | M2 |
| Assessed level | Latest completed placement result for the Lead, exposed by one query owned by F04 | M3; `getLatestAssessedLevel` in `trial-result.service.js` |

## Proposed rules for step 2

1. Goal matches when the course is a recorded Lead interest. Free-text `learning_needs` is displayed but never interpreted. This keeps matching deterministic and avoids G-08.
2. Level matches on CEFR equality. Schedule matches when every intake slot is in the Lead availability.
3. All three inputs are required. Each satisfied rule scores one point; zero-point results are omitted. Results with no goal match stay visible but state that the interest must be added before enrollment.
4. Order by score, seats available before full, course name, then start date. Intake ID breaks remaining ties.
5. Lead lookup outside scope returns 404, consistent with existing APIs. UC-004 A5 will be corrected to match.
6. Existing courses and intakes stay valid with empty new fields and are excluded from suggestions until configured.

## Integration

- Migration numbers: request `0012` for F05. Confirm with all owners before any branch merges.
- Shared files with conflict risk: `pages.jsx`, `crm.routes.js`, `lead.service.js`, `seed-service.js`.
- New F05 UI goes in its own page files to limit conflicts.
- F05 scoring tests inject synthetic levels. The T021 integration test uses real F04 result rows. A level outside A1 to C2 is reported as missing rather than mapped.

## F07 items to verify in step 5

- Scope checks on generic Student and Guardian write/delete routes.
- Enrollment in an existing intake after its course is hidden.
- Concurrent last-seat enrollment, cancellation seat release and audit rollback for enrollment and cancellation.
