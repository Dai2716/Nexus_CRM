# Tasks: Course Catalog, Intakes, Search and Suggestions

Performed by: Phan Le Thanh Nhan | Reviewed by: Pending (M3) | Edited by: Claude Code under user direction

Tests are written with each story. T001 to T008 are implemented; the T009 regression passes and PR A is not yet open. Results are in [verification.md](verification.md).

## Foundation

- [x] T001 Add migration 0012 and cover old rows and constraints in `migrations.test.js` (AC-503)
- [x] T002 Add levels, slots and shared validators; allowlist safe error details with tests (AC-102, AC-105, AC-202, AC-204, AC-402, AC-502)

## US1: Catalog

- [x] T003 Add catalog tests (AC-101 to AC-107)
- [x] T004 Implement catalog service and routes; remove generic course writes (AC-101 to AC-107)
- [x] T005 Build Manager catalog UI with hide confirmation and error states (AC-101 to AC-105)

## US2: Intakes

- [x] T006 Add intake tests and update existing intake fixtures (AC-201 to AC-208)
- [x] T007 Extend intake service and routes (AC-201 to AC-208)
- [x] T008 Build Manager intake UI and capacity view (AC-201 to AC-206)
- [ ] T009 Run US1/US2 regression and prepare PR A

## US3: Search

- [ ] T010 Add search tests (AC-301 to AC-304, AC-306)
- [ ] T011 Implement search service and route (AC-301 to AC-306)
- [ ] T012 Build search UI, empty and retry states (AC-302 to AC-305)

## US5: Availability

- [ ] T013 Add Lead availability tests (AC-501 to AC-503)
- [ ] T014 Implement API, form and detail changes (AC-501 to AC-503)

## US4: Suggestions

- [ ] T015 Unit-test scoring, order, exclusions and determinism (AC-403 to AC-407)
- [ ] T016 Integration-test scope, missing input and read-only behavior (AC-401, AC-402, AC-409)
- [ ] T017 Implement scoring, service, route and F04 boundary (AC-401 to AC-409)
- [ ] T018 Build Lead suggestion panel and all result states (AC-402 to AC-408)

## Finish

- [ ] T019 Add idempotent demo seed data
- [ ] T020 Run all unit, integration and build checks, record results and prepare PR B
- [ ] T021 Integrate and verify M3's assessed-level query (blocked by F04)
- [ ] T022 Correct PA3 UC-004 A5 to 404 and align other approved decisions

Order: T001-T009, then T010-T014, then T015-T020. T021 can run when F04 is available. T022 belongs to the documentation step.

## Found during step 3

- [ ] T023 Return date-only values without a timezone shift from F07 registration and enrollment responses
- [ ] T024 Preserve a Lead's hidden course interests when its form is edited
