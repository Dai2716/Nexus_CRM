# F07 Regression Record

Performed by: Claude Code (automated) | Reviewed by: Phan Le Thanh Nhan (manual UI check); M3, Tai and Ly pending | Edited by: Claude Code under user direction

Baseline `3e07c2f`, 2026-12-01. Specification-based tests were written first and run on unmodified code. Synthetic data only.

## Defects

| ID | Severity | Steps to reproduce | Expected | Actual on baseline | Status |
|---|---|---|---|---|---|
| F07-B01 | High | In UTC+7, open a Lead born 2010-05-20 and convert it with the prefilled date | Student born 2010-05-20 | Student saved as 2010-05-19 | Fixed, retested |
| F07-B02 | High | As a Counselor, list Guardians of another Counselor's Student | Not disclosed (FR-035) | Guardian name and contact returned | Fixed, retested |
| F07-B03 | High | Change a Student's `owner_id` to a user outside the actor's scope | 403 | 200, owner changed | Fixed, retested |
| F07-B04 | High | Manager deletes a converted Student without registrations | Student kept | 204; Lead loses its Student link | Fixed, retested |
| F07-B05 | Medium | In UTC+7, enroll or list registrations | Intake dates unchanged | Dates one day early | Fixed, retested |
| F07-B06 | Low | Enroll in a full intake | Capacity details and a specific message (UC-002 6.1) | Generic conflict without details | Fixed, retested |
| F07-B07 | Low | Close the success dialog with Close | Lead Details refresh (UC-002 step 4) | Found by inspection: refresh skipped | Fixed, UI retested |

Related hardening: a Guardian linked to a Student cannot be deleted (`GUARDIAN_LINKED`), because deletion would remove every family link. A Guardian not linked to any Student stays visible within the organization so it can be linked.

## Data already stored

F07-B01 may have stored wrong dates of birth before this fix. Existing records are not changed automatically because the intended date cannot be inferred. The team should check them.

## Results after fixes

| Check | Result |
|---|---|
| Unit tests | PASS, 22/22 |
| Integration tests | PASS, 103/103; 17 in `enrollment-regression.test.js` |
| F07 browser script | PASS, 23/23, run twice |
| F05 browser scripts | PASS, 35/35 and 27/27 |
| Frontend build | PASS |
| Manual UI check by owner (five step 5 handover scenarios) | PASS, reported by Phan Le Thanh Nhan on 2026-12-01 |
| M3, Tai and Ly review | NOT RUN |

Concurrency for the last seat, duplicate enrollment and cancellation, rollback on failed history/audit, and occupancy equal to active registrations passed on the baseline without code changes.

## Review needed

- Tai: date handling in `pool.js` affects Lead dates (F03); Student owner and delete rules.
- Ly: Guardian visibility in F07/UC-001.
- M1: dashboard totals after conversion, enrollment and cancellation have not been compared.
