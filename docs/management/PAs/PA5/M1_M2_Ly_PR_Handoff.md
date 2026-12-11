# M1 / M2-Ly PR Review Handoff

**Date:** 2026-12-11 (Asia/Saigon)  
**Branch:** `feat/khanh`  
**Review scope:** PA5 F04 pipeline and placement/trial results, with F06 appointment and F07 enrollment integration.

## Build and integration evidence

- **Frontend production build:** PASS. Ran `npm run build` from `src/frontend/`; Vite 5.4.21 transformed 103 modules and emitted `dist/index.html`, CSS (7.77 kB), and JS (338.02 kB). Console evidence: [`production-build-evidence.txt`](../../../src/frontend/production-build-evidence.txt).
- **Backend integration:** PASS, 107/107 on each of two consecutive runs using the isolated PostgreSQL 16 test database. F04 result tests 104–107 passed on both runs. Details and coverage limits are in [`F04_UC002_M3.md`](Test_Cases/F04_UC002_M3.md).
- **Separate unit check:** The Docker harness reported 21 passed / 1 failed. The unrelated failure is `SIGTERM drains the actual server process and exits cleanly` (`tests/unit/runtime.test.js:102`; expected child exit 0, got null). This does not change the independently rerun integration result.

## Commits in the current F04 stack

- `7605b1c` — docs(pa5): add F04 baseline and M3 design decisions
- `4fc990f` — docs(pa5): add F04 codebase discovery report
- `01a51e8` — docs(spec): add Spec Kit 012 for PA5 F04 pipeline and trial results
- `c3c1c93` — feat(f04): implement placement/trial results migration, API, and integration tests
- `b8f7606` — feat(f04): align lead pipeline UI and add trial result form with i18n
- `c018ffd` — test(f04): verify pipeline history, conversion, and enrollment stage invariants

## F04 / F06 / F07 integration notes

- **F06 → F04:** F06/UC-003 scheduling creates placement-test or trial-class appointments linked to the Lead, with reminder/timeline/audit writes in one transaction. F04 records a result against an eligible appointment and exposes it in Lead detail/timeline. F04 result creation/edit does not itself change the Lead stage. Appointment scheduling's browser dialog cancellation, timezone display, and language switching remain UI checks outside the 107-test backend suite.
- **F04 → F07:** F04's canonical Lead stages and history remain authoritative. `enrolled` is terminal and only successful F07 class registration may transition a Lead into it; F07 maintains capacity/duplicate safeguards and the stage-history/audit trail. F04 result entry does not convert or enroll the Lead.
- **Review boundary:** Current F04 test documentation notes that cancel-before-submit UI behavior, missing-score submission, and nonnumeric score input are not individually asserted in the backend integration suite. The score validation coverage includes blank recommended level, negative score, and score above maximum; scope, future/cancelled appointment, stale edit, duplicate, and rollback cases are covered.

## Reviewer focus

For M1 and M2/Ly PR review, check that the pipeline UI uses Lead stages/records, result writes preserve stage/version, results are appointment-bound and scoped, and the F07 registration boundary remains the only route to `enrolled`. The evidence above confirms production compilation and backend integration behavior; it does not claim browser-level acceptance coverage.
