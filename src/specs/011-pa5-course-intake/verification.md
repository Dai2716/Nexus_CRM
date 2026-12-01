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
| Suggestions with a real placement result | NOT RUN, blocked by F04 (T021) |
| Manual UI check by owner (six step 4 handover scenarios) | PASS, reported by Phan Le Thanh Nhan on 2026-12-01 |
| M3 and Tai review | NOT RUN |

Suggestion results in the browser came from the real service with an injected B2 level. The running API currently reports `assessed_level` as missing for every Lead.

Not fixed here: Lead and Student dates of birth use the same DATE serialization that shifted intake dates (T025, by inspection).
