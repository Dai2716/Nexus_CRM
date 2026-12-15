# Implementation Plan: Course Catalog, Intakes, Search and Suggestions

Performed by: Phan Le Thanh Nhan | Reviewed by: Pending (M3) | Edited by: Claude Code under user direction

**Spec**: [spec.md](spec.md) | **Data**: [data-model.md](data-model.md) | **API**: [contracts/course-intake-api.md](contracts/course-intake-api.md)

Stack: existing JavaScript ESM, Express, PostgreSQL, Zod and React. No new dependency.

## Components

| File | Change |
|---|---|
| `backend/src/db/migrations/0012_course_catalog_intakes.sql` | New columns and constraints |
| `backend/src/modules/crm/course-constants.js` | Levels, slots and shared validation |
| `backend/src/modules/crm/course.service.js` | Catalog and search |
| `backend/src/modules/crm/course-suggestion.js` | Pure scoring and ordering |
| `backend/src/modules/crm/course-suggestion.service.js` | Scoped read and missing-input check |
| `backend/src/modules/crm/assessed-level.js` | F04 boundary; normalizes M3's latest result to A1–C2 or null |
| `backend/src/modules/crm/class-intake.service.js` | Slots, status listing and stale error code |
| `backend/src/modules/crm/crm.routes.js` | Replace generic course routes and add suggestion route |
| `backend/src/modules/crm/lead.service.js`, `lead-detail.service.js` | Availability |
| `backend/src/db/seed-service.js` | Demo courses, intakes and availability |
| `backend/src/middleware/error.js` | Expose only validated, allowlisted details for hide count, occupancy/capacity and missing suggestion inputs; map 422 |
| `frontend/src/pages/Courses.jsx` | Catalog, intake and search UI |
| `frontend/src/components/CourseSuggestions.jsx` | Lead suggestion panel |
| `frontend/src/pages/pages.jsx`, `App.jsx`, `i18n.jsx` | Minimal integration |

## Technical decisions

1. Scoring is a pure function, so it can be unit-tested without a database.
2. Lead, level and candidate reads share one read-only transaction.
3. The service accepts an assessed-level resolver. Tests inject synthetic values; production uses the F04 boundary.
4. Course and intake mutations share a transaction with their audit record.
5. Course create and intake create keep database uniqueness as the final concurrency guard.
6. Hide locks the course row before counting intakes. Intake creation already locks the same row, preventing a hide/create race.
7. Lead array changes use element comparison because the current `===` check would treat equal arrays as changed.
8. `/courses/search` is registered before `/courses/:id`.
9. Lead forms request up to 100 courses. The current default page of 20 would omit demo or production options.
10. The current error handler maps 422 to 500, replaces messages with generic text and drops most `HttpError` details. F05 adds 422 and an allowlist of safe details. The UI selects its message by error code.
11. F05 reads DATE columns as text. The driver otherwise returns local midnight, which JSON moves to the previous day in Asia/Ho_Chi_Minh.

## Compatibility

`GET /courses` keeps its paginated response. Existing intake fields remain. New intakes require slots, so existing tests and clients that create them must be updated. The enrollment API is unchanged.

## Risks

| Risk | Response |
|---|---|
| M3 level query is late | Finish with injected fixtures; the live three-point demo stays blocked until integration |
| Shared file conflicts | Keep new logic in new files; rebase before the PR |
| Migration number collision | Confirm `0012` first; renumber only before shared use |
| F03 behavior changes | Run the Lead regression suite; Tai reviews availability |

## Constitution check

Scope is traced to FR and UC. Authorization is checked on the server, mutations are transactional, tests use isolated synthetic data, and the existing stack is retained. One note: the constitution cites single BE tasks, while PA5 is assigned by UC; this package traces to UC and FR.

## Delivery

PR A: foundation, US1 and US2. PR B: US3, US5 and US4. M3 reviews both; Tai also reviews US5.
