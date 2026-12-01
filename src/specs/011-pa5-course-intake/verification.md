# Verification Record: Step 3 (US1 and US2)

Performed by: Claude Code (automated) | Reviewed by: Pending (Phan Le Thanh Nhan, M3) | Edited by: Claude Code under user direction

Working tree on `7680e1a`, 2026-12-01. Isolated PostgreSQL 16 and synthetic data only.

| Check | Result |
|---|---|
| `npm run test:unit` | PASS, 15/15 |
| `npm run test:integration` | PASS, 71/71; 17 in `course-catalog.test.js` |
| Vite production build | PASS |
| Headless Chromium UI script, Asia/Ho_Chi_Minh | PASS, 27/27 checks |
| Reverting the DATE fix | Expected failures in AC-201 and AC-202 |
| Manual UI check by owner | NOT RUN |
| M3 review | NOT RUN |

The browser script covered create, edit, hide, duplicate code, dates, slots, capacity, stale edit and reload, load and save failure, role visibility and Vietnamese labels. It was a temporary script and is not part of the repository.

Defects found and fixed: intake dates shifted by one day in UTC+7; the stale-intake error used the Lead code; safe capacity details were not returned.
