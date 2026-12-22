# F05/UC-004 Test Cases and Decision Tables

Performed by: Phan Le Thanh Nhan | Reviewed by: Pending (M3) | Edited by: Claude Code under user direction

Source: FR-031, DEC-12, [spec.md](spec.md). All data is synthetic. This document is to be transferred to M1's template when available.

## Rule decision table

| Rule | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
|---|---|---|---|---|---|---|---|---|
| Goal | Y | Y | Y | N | Y | N | N | N |
| Level | Y | Y | N | Y | N | Y | N | N |
| Schedule | Y | N | Y | Y | N | N | Y | N |
| Score | 3 | 2 | 2 | 2 | 1 | 1 | 1 | Excluded |
| Add interest first | N | N | N | Y | N | Y | Y | Not applicable |

All eight columns are executed by the unit test for AC-403.

## Input and seat decisions

| Condition | Result |
|---|---|
| Any of interest, level or availability missing | No suggestions; identify every missing input |
| Level is not A1 to C2 | Treat as missing; never infer |
| Course not open, intake not upcoming, or required data missing | Exclude |
| Remaining seats 0 | Full, after otherwise equal results with seats |
| Remaining seats 1 to 3 | Limited |
| Remaining seats 4 or more | Available |

## Test cases

| ID | Case | Setup | Steps | Expected result | Level |
|---|---|---|---|---|---|
| F05-UC004-TC01 | Three matches | Interest IELTS; level B2; weekday evening. Upcoming IELTS B2 evening intake with seats. | Generate suggestions. | Row scores 3/3 and shows Goal, Level and Schedule as matched. | Service |
| F05-UC004-TC02 | Two matches without interest | As 01, with a different B2 evening course. | Generate suggestions. | Row scores 2/3; Goal is not matched; it says to add the course interest before enrollment. | Service |
| F05-UC004-TC03 | Schedule is only partly available | Intake needs weekday evening and weekend evening; Lead has weekday evening. | Generate suggestions. | Schedule is not matched; other criteria still score. | Service |
| F05-UC004-TC04 | Adjacent level | Lead B2; interested course is B1 or C1; schedule fits. | Generate suggestions. | Level is not matched; score is 2/3. | Service |
| F05-UC004-TC05 | Zero matches | Course is not an interest, level differs and schedule differs. | Generate suggestions. | Intake is not listed. If none remain, the no-match message links to course search. | Service |
| F05-UC004-TC06 | All inputs missing | Lead has no interest, placement level or availability. | Generate suggestions. | No results; all three missing inputs are named. | API |
| F05-UC004-TC07 | One input missing | Remove interest, level and availability one at a time. | Generate suggestions each time. | Only the removed input is named and no results appear. | Service |
| F05-UC004-TC08 | Full intake | As 01, with occupancy equal to capacity. | Generate suggestions. | Intake is labelled Full with 0 seats. No waitlist is offered. | Service |
| F05-UC004-TC09 | Order and tie-breakers | Rows with equal and different scores, seats, names, dates and intake IDs. | Generate twice with different source order. | Order is score, seats, name, start date, ID; both results are identical. | Service |
| F05-UC004-TC10 | Incomplete or ineligible catalog | Missing level, duration, tuition or slots; hidden/draft course; active/closed/cancelled intake. One row has zero tuition. | Generate suggestions. | Ineligible rows are excluded. Zero tuition is valid and remains. | Service |
| F05-UC004-TC11 | Unauthorized access | Another Counselor, another team/organization, former owner, Admin, no session, archived Lead. | Request suggestions. | No Lead data. 404 outside scope or archived; 403 Admin; 401 without a session. | API + service |
| F05-UC004-TC12 | Read-only behavior | Record Lead, interests, courses, intakes, registrations, history, activities and audit. | Generate suggestions and compare. | Every record is unchanged. | Service |
| F05-UC004-TC13 | Retrieval failure | Suggestion request returns a server error. | Generate, then Retry after service recovers. | Error and Retry appear; retry shows the current response. | UI |
| F05-UC004-TC14 | Seat label boundaries | Remaining seats are 0, 1, 3 and 4. | Generate suggestions. | Full, Limited, Limited, Available. | Service |
| F05-UC004-TC15 | Add interest, then enroll | Case 02 result; converted Student. | Try to enroll; add the interest; enroll again. | First attempt is rejected; second succeeds and allocates one seat. | API + service |

## Development results

Automated development checks on 2026-12-01, before team integration. Service cases use an injected placement level.

| ID | Automated coverage | Result |
|---|---|---|
| F05-UC004-TC01 | Unit, Integration, UI | PASS |
| F05-UC004-TC02 | Unit, Integration, UI | PASS |
| F05-UC004-TC03 | Unit | PASS |
| F05-UC004-TC04 | Unit | PASS |
| F05-UC004-TC05 | Unit, Integration, UI | PASS |
| F05-UC004-TC06 | Integration | PASS |
| F05-UC004-TC07 | Integration | PASS |
| F05-UC004-TC08 | Unit, Integration, UI | PASS |
| F05-UC004-TC09 | Unit | PASS |
| F05-UC004-TC10 | Unit, Integration | PASS |
| F05-UC004-TC11 | Integration | PASS |
| F05-UC004-TC12 | Integration | PASS |
| F05-UC004-TC13 | UI | PASS |
| F05-UC004-TC14 | Unit | PASS |
| F05-UC004-TC15 | Integration | PASS |

## Final execution on the integrated build

Run on `ee9add7` (`main` at `62c67e5` plus the F05/F07 usability commit) with F04 results recorded through the API. Details, environment and limits: [F05_Execution_Results.md](../../../docs/management/PAs/PA5/A_Testing/F05_Execution_Results.md), where these cases are `TC-F05-01` to `TC-F05-15` and `TC-F05-16` adds enrollment from a suggestion.

| ID | Date | Tester | Actual result | Pass/Fail | Bug ID |
|---|---|---|---|---|---|
| F05-UC004-TC01 | 2026-12-22 | Claude Code (scripted) | 3/3, all three criteria matched; level B2 from F04 | Pass | — |
| F05-UC004-TC02 | 2026-12-22 | Claude Code (scripted) | 2/3, Goal not matched, interest hint shown | Pass | — |
| F05-UC004-TC03 | 2026-12-22 | Claude Code (scripted) | 2/3, Schedule not matched | Pass | — |
| F05-UC004-TC04 | 2026-12-22 | Claude Code (scripted) | 2/3, Level not matched (C1) | Pass | — |
| F05-UC004-TC05 | 2026-12-22 | Claude Code (scripted) | Zero-point intake absent; no-match message links to search | Pass | — |
| F05-UC004-TC06 | 2026-12-22 | Claude Code (scripted) | All three inputs named, no results | Pass | — |
| F05-UC004-TC07 | 2026-12-22 | Claude Code (scripted) | Only the removed input named each time | Pass | — |
| F05-UC004-TC08 | 2026-12-22 | Claude Code (scripted) | Full, 0 seats, after 3/3 rows with seats; no waitlist | Pass | — |
| F05-UC004-TC09 | 2026-12-22 | Claude Code (scripted) | Identical responses; order follows all five keys | Pass | — |
| F05-UC004-TC10 | 2026-12-22 | Claude Code (scripted) | Hidden-course and closed intakes absent; zero tuition kept | Pass | — |
| F05-UC004-TC11 | 2026-12-22 | Claude Code (scripted) | 200 Manager; 404 other Counselors and archived; 403 Admin; 401 no session | Pass | — |
| F05-UC004-TC12 | 2026-12-22 | Claude Code (scripted) | Hashes equal before and after | Pass | — |
| F05-UC004-TC13 | 2026-12-22 | Claude Code (scripted) | Error and Retry; Retry shows current results | Pass | — |
| F05-UC004-TC14 | 2026-12-22 | Claude Code (scripted) | Full, Limited, Limited, Available | Pass | — |
| F05-UC004-TC15 | 2026-12-22 | Claude Code (scripted) | 400 before the interest; enrolled after it, occupancy +1 | Pass | — |

A manual walkthrough by the owner and M3's review are pending.
