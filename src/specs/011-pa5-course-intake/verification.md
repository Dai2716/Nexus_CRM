# Verification Record: Step 3 (US1 and US2)

Performed by: Claude Code (automated) | Reviewed by: Phan Le Thanh Nhan (manual UI check); M3 pending | Edited by: Claude Code under user direction

Working tree on `7680e1a`, 2026-12-01. Isolated PostgreSQL 16 and synthetic data only.

| Check | Result |
|---|---|
| `npm run test:unit` | PASS, 15/15 |
| `npm run test:integration` | PASS, 71/71; 17 in `course-catalog.test.js` |
| Vite production build | PASS |
| Headless Chromium UI script, Asia/Ho_Chi_Minh | PASS, 27/27 checks |
| Reverting the DATE fix | Expected failures in AC-201 and AC-202 |
| Manual UI check by owner (six steps from the step 3 handover) | PASS, reported by Phan Le Thanh Nhan on 2026-12-01 after `0c78405` was pushed |
| M3 review | NOT RUN |

The browser script covered create, edit, hide, duplicate code, dates, slots, capacity, stale edit and reload, load and save failure, role visibility and Vietnamese labels. It was a temporary script and is not part of the repository.

Defects found and fixed: intake dates shifted by one day in UTC+7; the stale-intake error used the Lead code; safe capacity details were not returned.

# Verification Record: Step 4 (US3, US4 and US5)

Performed by: Claude Code (automated) | Reviewed by: Phan Le Thanh Nhan (manual UI check); M3 and Tai (US5) pending | Edited by: Claude Code under user direction

Working tree on `c978e73`, branch `PA5/nhan-f05-suggestions`, 2026-12-01. Isolated PostgreSQL 16 and synthetic data only.

| Check | Result |
|---|---|
| `npm run test:unit` | PASS, 21/21 |
| `npm run test:integration` | PASS, 86/86; 15 in `course-suggestions.test.js` |
| Vite production build | PASS |
| Headless Chromium UI script, step 4 | PASS, 35/35 checks |
| Step 3 UI script after component extraction | PASS, 27/27 (before the final seed and layout adjustments) |
| Mutations of scoring and ordering rules | 11/11 detected by unit tests |
| Suggestions with a real placement result | NOT RUN at this step; see the T021 record below |
| Manual UI check by owner (six step 4 handover scenarios) | PASS, reported by Phan Le Thanh Nhan on 2026-12-01 |
| M3 and Tai review | NOT RUN |

Suggestion results in the browser came from the real service with an injected B2 level. The running API currently reports `assessed_level` as missing for every Lead.

Not fixed here: Lead and Student dates of birth use the same DATE serialization that shifted intake dates (T025, by inspection).

# Verification Record: T021 (F04 assessed level)

Performed by: Claude Code (automated) | Reviewed by: Pending (Phan Le Thanh Nhan, M3) | Edited by: Claude Code under user direction

Working tree on branch `PA5/nhan-f05-assessed-level`, based on `4110a1f` (main after #73), 2026-12-15. Isolated PostgreSQL 16 and synthetic data only.

Changes: `assessed-level.js` calls M3's `getLatestAssessedLevel` and normalizes the result to A1–C2 or null. Suggestions now use the team Lead scope (`leadTeamReadScopeClause`), the same as Lead Details.

| Check | Result |
|---|---|
| `npm run test:unit` | PASS, 22/22 |
| `npm run test:integration` | 161/162; 17 in `course-suggestions.test.js` pass, 2 of them new |
| Remaining integration failure | `dashboard.test.js` (F08, M1): creates an intake without `schedule_slots`; present on main before this change |
| Vite production build | PASS |
| Mutations: no case normalization, old Lead scope, counting non-completed appointments | 3/3 detected |
| Mutation: accept non-CEFR text in `assessed-level.js` | Not detected; the service still rejects it as missing, so the output is unchanged |
| Manual check with a recorded result in the UI | NOT RUN |
| Scripted UI check with results recorded through the F04 API (2026-12-22, `ee9add7`) | PASS; TC-F05-01 to TC-F05-16 in [F05_Execution_Results.md](../../../docs/management/PAs/PA5/A_Testing/F05_Execution_Results.md) |
| M3 review | NOT RUN |

The T021 test records ` b2 ` through the F04 API and expects B2 with 3-point results. It then checks that a later scheduled appointment and a cancelled appointment's result are ignored, that a newer completed trial-class result (C1) is used, and that a newer `IELTS 6.5` result is reported as missing without falling back to C1.

Known limits:

- F04 stores `recommended_level` as free text. PA3 F04/UC-002 describes a level selector; a CEFR selector would prevent non-matching entries. To be decided by M3.
- Leads without `team_id`, including all seeded demo Leads, return 404, as Lead Details already does. The seed needs a team assignment decision (Tai).
