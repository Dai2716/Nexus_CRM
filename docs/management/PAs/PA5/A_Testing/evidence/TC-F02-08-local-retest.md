# TC-F02-08 local retest

Date: 2026-12-28 (ICT). Source revision: `58cef3cbf736d59f45bd045b795f19162061b508`. Environment: Chrome with the local CRM, team disbandment enabled for this run, and disposable PostgreSQL 16. Test data: synthetic teams and accounts.

| Check | Observed result |
|---|---|
| Admin confirmation in Chrome | The dialog listed the consequences and required the exact team name. After confirmation, the UI showed “Đã giải thể nhóm”. It reported 2 Counselor records deactivated, 1 Lead detached, 1 open task closed, and 1 future appointment cancelled. The fixture included 1 active Counselor and 1 already inactive Counselor attached to the team. |
| Database and audit after confirmation | The active Counselor's existing account became inactive and teamless. The Manager stayed active and attached to Team A. The Lead kept its owner and lost its team association. The task was `closed`, the appointment was `cancelled`, and the disband audit event recorded the cancellation reason `Team disbanded`. |
| Manager history | The history request returned HTTP 200 and contained the Counselor roster and the final snapshot with 1 active Lead and 1 open task. The Manager's edit request returned HTTP 403. |
| Counselor access and reapplication | Fresh sign-in and Lead access with the old session returned HTTP 401. Reapplication returned HTTP 401 with an incorrect password and HTTP 202 with the existing password. The same account stayed inactive and teamless while pending, with HTTP 401 for sign-in and Lead access. |
| Manager B approval | The decision returned HTTP 200. The existing Counselor account became active, was assigned to Team B, and received HTTP 200 for both sign-in and Lead access. |
| Transaction behavior | T025 verified that a forced audit failure rolls back all disband changes and that concurrent approval and disbandment leave one consistent outcome. |

The Admin confirmation was performed in Chrome. The remaining checks in the same scenario were verified through API requests and database assertions. The rollback and concurrency checks ran separately in the repository's integration suites.

Integration command from `src/backend` with the isolated test database configured:

```sh
node --test --test-concurrency=1 tests/integration/team-management.test.js tests/integration/auth.test.js
```

```text
ok 42 - T025 service disbands an isolated team atomically with snapshot and all lifecycle effects
ok 43 - T025 rolls back all disband effects when the team audit insert fails
ok 44 - T025 approval and team disband serialize without conflicting request or membership effects
# tests 44
# pass 44
# fail 0
# skipped 0
```
