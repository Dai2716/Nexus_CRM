# PA5 Functional Test Execution Results — F05/UC-004

Performed by: Claude Code (scripted browser and API run) under Phan Le Thanh Nhan's direction | Reviewer: Lam Tuan Khanh (M3), pending | Edited by: Claude Code under user direction

Execution date: 2026-12-22, Asia/Ho_Chi_Minh. Feature: F05/UC-004, Generate Rule-Based Course Suggestions.
Source cases: [F05_Test_Cases.md](F05_Test_Cases.md).

Build: commit `ee9add7` on `PA5/nhan-polish`, which is `main` at `62c67e5` (after PR #78) plus the F05/F07 usability commit. The F05/F07 API is the same as on `main`.

Environment: Linux; headless Chromium 1255 driven by Playwright 1.57, viewport 1400×1000, browser time zone Asia/Ho_Chi_Minh, English UI. The Vite dev server proxied to a real Express API (Node.js 22.22). Data was in a disposable PostgreSQL 16 container with the demo seed plus synthetic fixtures. No shared or application database was used. The containers and servers were removed after the run.

Fixture method:
- Courses, intakes, Leads, stage changes, archiving, conversion and enrollment used the real APIs or UI.
- Every assessed level came from `POST /leads/{id}/appointments/{id}/result` (F04).
- SQL was used for three things only: placement appointments one hour in the past (scheduling only accepts future times), seat counts for the four boundary intakes in TC-F05-14, and a second team with one Counselor for TC-F05-11.

**Outcome: 16/16 cases passed. No defects found.** The browser recorded no page errors. The run was repeated on a freshly seeded database after the order check in TC-F05-09 was made to cover all five sort keys; both runs passed.

## 1. Feature Summary

| Feature / Use Case | Owner | Total Cases | Passed | Failed | Blocked | Pass Rate |
|---|---|---:|---:|---:|---:|---:|
| `F05/UC-004` Course Suggestions | Phan Le Thanh Nhan (M2) | 16 | 16 | 0 | 0 | 100% |

## 2. Detailed Execution Log

| Test Case ID | Test Date | Tester | Result (`Pass`/`Fail`) | Actual Result | Linked Bug ID |
|---|---|---|---|---|---|
| `TC-F05-01` | 2026-12-22 | Claude Code (scripted) | Pass | `DEMO-IELTS-EVE`: 3/3; Goal, Level and Schedule Matched; profile shows assessed level B2 from the F04 result. | — |
| `TC-F05-02` | 2026-12-22 | Claude Code (scripted) | Pass | `DEMO-B2-EVE`: 2/3; Goal Not matched; the interest hint is shown and the row offers "Add course interest" instead of enrollment. | — |
| `TC-F05-03` | 2026-12-22 | Claude Code (scripted) | Pass | `TC-IELTS-MIX` (weekday and weekend evening) for a weekday-evening Lead: 2/3; Schedule Not matched; Goal and Level Matched. | — |
| `TC-F05-04` | 2026-12-22 | Claude Code (scripted) | Pass | `TC-ACAD-EVE` (C1, a course of interest) for a B2 Lead: 2/3; Level Not matched (C1); Goal Matched. | — |
| `TC-F05-05` | 2026-12-22 | Claude Code (scripted) | Pass | `DEMO-A1-WKD` (no criterion met) is not listed for Lead One. For the complete C2 / weekend-evening Lead, the no-match message and the course-search link appear. | — |
| `TC-F05-06` | 2026-12-22 | Claude Code (scripted) | Pass | No results table. Listed: course of interest, placement level and preferred study schedule are missing. | — |
| `TC-F05-07` | 2026-12-22 | Claude Code (scripted) | Pass | Each of the three Leads showed exactly one missing item, matching the input removed. | — |
| `TC-F05-08` | 2026-12-22 | Claude Code (scripted) | Pass | `TC-IELTS-ONE`, filled by TC-F05-16: 3/3, "Full" with 0 seats, after every 3/3 intake with seats (row 5 of 11); enroll button disabled; no waitlist text. | — |
| `TC-F05-09` | 2026-12-22 | Claude Code (scripted) | Pass | Two API responses were identical (11 rows). Every adjacent pair follows score, seats before full, course name, start date and intake ID. The UI showed the same order. Evidence: [screenshot](evidence/TC-F05-09-suggestion-order.png) (final state for Lead Two). | — |
| `TC-F05-10` | 2026-12-22 | Claude Code (scripted) | Pass | `TC-FREE-EVE` listed with tuition 0 (2/3). `TC-HIDE-EVE` (course hidden by the Manager) and `TC-IELTS-CLOSED` are absent. Draft and missing-level rows are legacy data the UI cannot create; see section 3. | — |
| `TC-F05-11` | 2026-12-22 | Claude Code (scripted) | Pass | Team Manager 200; same-team non-owner Counselor 404; Team B Counselor 404; Admin 403; no session 401; archived Lead 404. Refused responses held no Lead data. The Team B Counselor's Lead page showed neither the Lead nor the panel. | — |
| `TC-F05-12` | 2026-12-22 | Claude Code (scripted) | Pass | The hash of leads, interests, courses, intakes, registrations, stage history, activities and audit logs was the same before and after two generations (`4c62fe286eac…`). | — |
| `TC-F05-13` | 2026-12-22 | Claude Code (scripted) | Pass | [controlled failure] A 500 response showed "Unable to evaluate course suggestions at this time." with Retry. Retry reached the API and showed current suggestions. | — |
| `TC-F05-14` | 2026-12-22 | Claude Code (scripted) | Pass | Remaining 0, 1, 3, 4 seats were labelled Full, Limited, Limited, Available. | — |
| `TC-F05-15` | 2026-12-22 | Claude Code (scripted) | Pass | Before the interest: `POST /registrations` returned 400 and occupancy stayed 0. After the interest was added: the row scored 3/3, enrollment from the row succeeded and occupancy went from 0 to 1. | — |
| `TC-F05-16` | 2026-12-22 | Claude Code (scripted) | Pass | Enroll in this intake, then the Student profile, then the class step with `TC-IELTS-ONE` preselected and marked "Suggested 3/3", then confirm. Database: registration active, occupancy 1/1, Lead stage `enrolled`. | — |

## 3. Automated Checks on the Same Build

| Check | Command | Result |
|---|---|---|
| Backend unit | `npm run test:unit` (`src/backend`) | PASS, 135/135; 6 in `course-suggestion.test.js` |
| Backend integration | `npm run test:integration` on an isolated `nexus_f05_test` database carrying the `nexus-crm:isolated-test:v1` marker | PASS, 203/203; 17 in `course-suggestions.test.js` |
| Frontend build | `npm run build` (`src/frontend`) | PASS |

The unit tests run all eight rule combinations from the decision table, the order with shuffled input, and the exclusion of draft, missing-level and unconfigured rows. They complete TC-F05-09 and TC-F05-10 for data the UI cannot create. Integration tests cover the other-organization and former-owner cases of TC-F05-11.

## 4. Coverage Limits

- The cases were run by a script, not clicked by a person. A manual walkthrough by the owner and M3's review are still pending.
- The UI was checked in English. The Vietnamese labels of the suggestion panel and registration dialog were checked separately on 2026-12-22 while building the `ee9add7` commit.
- TC-F05-13 used a browser-side 500 response. A real database outage was not forced.
- The rejection in TC-F05-15 was sent through the API. The registration dialog only lists intakes of the Lead's interests, so it cannot send that request.
- The generic message in that 400 response ("Invalid request data") is not shown in the UI.

## 5. Bug Report

No failures, so no bug entries. Defects found earlier in F05/F07 development and regression are recorded in [verification.md](../../../../../src/specs/011-pa5-course-intake/verification.md) and [f07-regression.md](../../../../../src/specs/011-pa5-course-intake/f07-regression.md).
