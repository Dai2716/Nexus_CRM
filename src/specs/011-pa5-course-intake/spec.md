# Feature Specification: Course Catalog, Intakes, Search and Suggestions

Performed by: Phan Le Thanh Nhan | Reviewed by: Pending (M3) | Edited by: Claude Code under user direction

**Feature**: `011-pa5-course-intake` | **Status**: Approved by owner 2026-12-01; M3 review pending
**Traceability**: F05/UC-001 to UC-004; FR-028 to FR-031; DEC-02, DEC-06, DEC-12
**Baseline and gaps**: [scope.md](scope.md)

## User stories and acceptance

### US1: Manage the course catalog (UC-001)

- AC-101: A Manager creates a course with code, name, program, curriculum, CEFR level, duration in weeks and base tuition. It is saved with its audit record in one transaction.
- AC-102: Blank required text, unknown level, non-positive duration or negative tuition returns 400 with field errors. The form keeps its values.
- AC-103: A duplicate code in the organization returns 409 `DUPLICATE_COURSE_CODE`.
- AC-104: A stale edit returns 409 `STALE_COURSE_VERSION` and changes nothing.
- AC-105: Hiding a course with upcoming or active intakes requires explicit confirmation. Existing registrations are unaffected.
- AC-106: Counselors and Admins receive 403 on create and edit. No role can delete a course.
- AC-107: If the audit write fails, the course change is rolled back.

### US2: Manage intakes and capacity (UC-002)

- AC-201: A Manager creates an intake for an active course with code, dates, schedule text, at least one schedule slot and capacity. Its status is `upcoming`.
- AC-202: End date on or before start date, empty slots or non-positive capacity returns 400.
- AC-203: A hidden or missing course is rejected on create.
- AC-204: Capacity below occupancy returns 409 and leaves capacity unchanged.
- AC-205: A stale edit returns 409 `STALE_INTAKE_VERSION`.
- AC-206: Managers can list all statuses, including closed and cancelled. Counselors see upcoming and active only.
- AC-207: Counselors cannot create or edit. Intakes cannot be deleted.
- AC-208: If the audit write fails, the intake change is rolled back.

### US3: Search courses and seats (UC-003)

- AC-301: Managers and Counselors filter active courses by keyword, level, schedule slot and start-date range. Filters combine with AND, and no filter lists all active courses.
- AC-302: Each intake shows dates, schedule, capacity, occupancy and remaining seats.
- AC-303: Availability is `Full` at 0 seats, `Limited` at 1 to 3 and `Available` above 3.
- AC-304: A course without current intakes remains listed with a notice unless a slot or date filter is set.
- AC-305: No matches shows an empty state. A retrieval error shows a refresh action.
- AC-306: Search reads current data and changes no records.

### US4: Generate rule-based suggestions (UC-004)

- AC-401: An authorized Counselor or Manager receives results for one non-archived Lead. A Lead outside current scope returns 404.
- AC-402: If course interest, assessed level or availability is missing, no results are generated. Every missing input is identified.
- AC-403: Goal, level and schedule each add one point under the rules below. Every result shows its score and the outcome of all three criteria.
- AC-404: Results use the specified deterministic order. Equal input and data produce equal output.
- AC-405: Zero-point results and unconfigured courses or intakes are excluded.
- AC-406: A full intake is labelled `Full` with zero seats. No waitlist is offered.
- AC-407: A result without goal match shows that the interest must be added before enrollment.
- AC-408: No matches links to course search. A retrieval error offers Retry.
- AC-409: Generating suggestions changes no Lead, seat, registration, stage or audit record.

### US5: Record Lead availability (shared with F03)

- AC-501: Authorized staff can set, change and clear availability slots when creating or editing a Lead.
- AC-502: Unknown or repeated slots return 400. Slots appear on Lead Details.
- AC-503: Requests that omit availability behave as before.

## Matching rules

| Rule | One point when |
|---|---|
| Goal | The intake's course is one of the Lead's recorded course interests |
| Level | Course CEFR level equals the latest assessed level |
| Schedule | Every intake slot is included in the Lead's availability |

Eligible rows are `upcoming` intakes of `open` courses with level, duration, tuition and schedule slots configured.

Order: score descending; intakes with seats before full; course name ascending; start date ascending; intake ID ascending. Free-text `learning_needs` is displayed but never interpreted.

## Business decisions

| ID | Decision | Approval |
|---|---|---|
| D-01 | CEFR A1 to C2, exact equality | User, 2026-12-01 |
| D-02 | Six schedule slots; schedule matches by subset | User, 2026-12-01 |
| D-03 | Goal uses recorded course interests | User, 2026-12-01 |
| D-04 | Partial matches stay visible; a non-interest result shows a reminder | User, 2026-12-01 |
| D-05 | A Lead outside scope returns 404; PA3 UC-004 A5 will be corrected | User, 2026-12-01 |
| D-06 | `Limited` means 1 to 3 seats | User, 2026-12-01 |
| D-07 | One result per upcoming intake; a course without one appears only in search | User, 2026-12-01 |
| D-08 | Admin keeps catalog read access and loses write access | User, 2026-12-01 |
| D-09 | A course without tuition is excluded from suggestions | User, 2026-12-01 |

## Out of scope

Enrollment changes, seat holds, waitlists, predictive AI, recording placement results (F04) and surcharges.

## Dependency

F04 (M3) supplies the level through `getLatestAssessedLevel`: the `recommended_level` of the result on the Lead's most recent completed placement-test or trial-class appointment. F05 ignores case and surrounding spaces and accepts only A1 to C2. Any other text, such as `IELTS 6.5`, is reported as a missing `assessed_level`. An older CEFR result is not used in its place.
