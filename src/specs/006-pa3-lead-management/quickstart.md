# Runtime Verification Guide: PA3 Lead Management and F06/UC-003

**Status**: Focused T052 API/persistence scenarios and the full backend integration suite passed; browser-level dialog cancellation, timezone rendering, and bilingual switching were not exercised. The remaining unit-test shutdown issue is recorded in [verification.md](verification.md).

## Prerequisites

- Use a local development database or a dedicated isolated `*_test` database. Never point verification at shared or production data.
- Configure Node.js 22+, PostgreSQL, and the backend environment as described in [backend README](../../backend/README.md).
- Apply additive migrations from `src/backend/` with `npm run db:migrate`; confirm migration 0011 is applied before exercising appointment routes.
- For the integration harness, set `TEST_DATABASE_URL` to a loopback PostgreSQL database with the required `nexus-crm:isolated-test:v1` marker. The runner refuses other targets.
- Use synthetic Counselor, Manager, Lead, course, and (for cross-lead Student conflict coverage) linked Student records.

## F06/UC-003 acceptance scenarios

1. Sign in as a Counselor who owns an active Consulting or Trial Lead. Schedule both a placement test and a trial class with a valid interval, room, and an eligible proctor. Confirm the Counselor defaults to self, can select an active same-team Counselor, and a Manager must explicitly select an active same-team Counselor.
2. Confirm each successful response contains the appointment and reminder task. Confirm `GET /api/appointments` shows it only to its assigned Counselor and an in-scope Manager; Lead Details shows its appointment and timeline event. Confirm the task assignee is the selected Counselor and `due_at` equals the appointment start.
3. Submit an end time equal to or earlier than the start. Expect 400 with “The end time must be later than the start time.” Confirm no appointment, task, activity, or audit row was committed.
4. Submit overlapping scheduled intervals for the same staff member and, separately, the same linked Student. Expect 409 `APPOINTMENT_TIME_CONFLICT` with conflicting time and staff details. Confirm adjacent intervals are accepted and completed/cancelled appointments do not block a new schedule.
5. Try Admin, out-of-scope Counselor, cross-team staff, inactive staff, archived Lead, and unsupported Lead-stage requests. Confirm authorization and no partial writes.
6. Force each transactional persistence step (appointment, reminder task, timeline activity, audit) to fail in an isolated integration fixture. Confirm the transaction leaves no partial records; retry the still-filled dialog successfully.
7. Cancel a filled dialog without submitting. Confirm no appointment, task, activity, or audit row was created.
8. Verify date/time entry and display use `Asia/Ho_Chi_Minh`, with absolute instants stored consistently.

## T052 commands and separate UI checks

The focused T052 check was run from `src/backend/` inside the disposable Node/PostgreSQL Docker environment:

```powershell
node --test --test-concurrency=1 tests/integration/appointment-scheduling.test.js
```

For broader backend regression checks, `npm run test:unit` and `npm run test:integration` require the documented isolated environment. The full integration suite passed 43/43 after the fixes listed in [verification.md](verification.md); a separate unit-test shutdown case remains failing. Browser-level dialog cancellation and timezone rendering remain separate UI acceptance checks. From `src/frontend/`, run:

```powershell
npm run build
```

Record the exact commands, database/environment, PASS/FAIL/NOT RUN outcomes, and any unverified scenarios in [verification.md](verification.md). T052 covers the focused API/transaction scenarios listed in `tasks.md`; browser-level cancellation, timezone presentation, and language switching remain separate UI acceptance checks.
