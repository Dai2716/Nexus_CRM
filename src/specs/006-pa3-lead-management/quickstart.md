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

## PA5 F03 Lead team-association scenarios — T056 and T057 read slice verified; full scope not verified

These scenarios validate the PA5 extension only; the original PA3/F06 results above remain
unchanged. T056's Lead creation behavior and focused integration coverage passed in the isolated
harness on 2026-12-13. The harness summaries were supplied for this run:

**Unit**

```text
1..22
# tests 22
# suites 0
# pass 22
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1537.885543
```

**Integration lượt 1**

```text
1..139
# tests 139
# suites 0
# pass 139
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 32470.347765
```

**Integration lượt 2**

```text
1..139
# tests 139
# suites 0
# pass 139
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 31942.498098
```

The integration runs include T056 coverage for server-derived team association, Manager-created
ownerless Leads, client `team_id` override rejection, and creation denial when the actor's team is
inactive.

### T057 verification history

**Earlier integration run — 2026-12-13: FAIL.** Integration completed 139/140; the T057
list/detail/quick-search test failed. Retain this result as the initial failure record.

**T057 list/detail/quick-search rerun — 2026-12-13: PASS.** The earlier T057 assertion failure was corrected.

- Unit: 22 tests, 22 pass, 0 fail.
- Integration run 1: 140 tests, 140 pass, 0 fail.
- Integration run 2: 140 tests, 140 pass, 0 fail.
- T057 list/detail/quick search passed in both integration runs.

The T057 list/detail/quick-search slice is verified. The remaining T057 work, T058, and T060
remain incomplete. These results do not verify full F03 team scope: NULL-team Lead quarantine
across all access paths remains unimplemented and unverified.

### Latest overall harness run — 2026-12-13

Node.js: **22.23.5**. These are overall harness results, not confirmation that all T057 work or
full F03 team scope is complete.

**First run — FAIL:** Integration completed 141/142, with 1 failure. The supplied log did not
include details identifying the failed test.

**Rerun — PASS:**

- Unit: 22 tests, 22 pass, 0 fail.
- Integration run 1: 142 tests, 142 pass, 0 fail.
- Integration run 2: 142 tests, 142 pass, 0 fail.

T057 remains incomplete; these overall harness totals do not verify its remaining paths or full
F03 NULL-team quarantine.

### Latest overall harness run — 2026-12-13 (T060 assignment/workload coverage)

Node.js: **22.23.5**. This is an overall harness result; it does not mark T058 or full F03 complete.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 145/145 pass, 0 fail.
- Integration run 2: 145/145 pass, 0 fail.
- Both integration runs passed coverage for single assignment, atomic bulk assignment, and
  assignment workload excluding NULL-team Leads.

The separate requirement that staff membership changes must not automatically change
`Lead.team_id` still requires its own confirmation. These totals do not establish that behavior or
complete T058/full F03.

### Latest overall harness run — 2026-12-13 (T057/T058 coverage)

Node.js: **22.23.5**. These are overall harness results and do not establish completion of full F03.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 146/146 pass, 0 fail.
- Integration run 2: 146/146 pass, 0 fail.
- Both integration runs passed T057 ScopeAlpha list/detail/search, T058 single assignment and
  atomic bulk assignment, workload exclusion of NULL-team Leads, and verification that a staff
  membership change does not automatically move an existing Lead's `team_id`.

T058's implementation and listed coverage are verified by these two integration runs. T057 and
T060 remain incomplete, and full F03 team scope is not verified.

### Latest overall harness run — 2026-12-14 (T060 disband collaborator coverage)

Node.js: **22.23.5**. This overall harness result does not establish that full F03 team scope is
verified.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 147/147 pass, 0 fail.
- Integration run 2: 147/147 pass, 0 fail.
- Both integration runs passed the `clearLeadTeamForDisband` transaction coverage: rollback
  preserved Lead data and assignment history; commit cleared `team_id` while preserving `owner_id`,
  version, other Lead fields, and assignment history.

T057 and T060 remain incomplete; the integration result is not verification of full F03.

### Latest overall harness run — 2026-12-14 (T057 cross-feature scope updates)

Node.js: **22.23.5**. This is an overall harness result; it does not mark T057 complete or verify
full F03 team scope.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 147/147 pass, 0 fail.
- Integration run 2: 147/147 pass, 0 fail.
- The harness confirmed removal of legacy scope helpers, Lead scoping on the Enrollment board and
  AI context, and hiding an out-of-scope Lead name in appointment conflict responses.

Static review still finds unscoped linked-Lead references in Student registration list/cancel
paths; see T057 in `tasks.md`. T057 and T060 remain incomplete, and full F03 is not verified.

### Latest overall harness run — 2026-12-14 (T057 registration scope)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 148/148 pass, 0 fail.
- Integration run 2: 148/148 pass, 0 fail.
- T057 registration coverage passed for `GET /api/registrations` and
  `PATCH /api/registrations/:id/cancel`: Manager/Counselor lists include an in-scope Lead and
  exclude other-team/NULL-team Leads; Manager cancellation returns a generic 404 without state or
  audit changes for an out-of-scope Lead and succeeds for an in-scope Lead.

T057's implementation and current coverage are complete. T060 remains incomplete because overall
NULL-team quarantine coverage is still partial; full F03 is not verified.

### Latest overall harness run — 2026-12-14 (T060 dashboard Lead metrics)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 149/149 pass, 0 fail.
- Integration run 2: 149/149 pass, 0 fail.
- `T060 Manager dashboard Lead metrics exclude NULL-team Leads` passed in both integration runs.
  The test confirms a same-team Lead is counted and adding a synthetic NULL-team Lead does not change
  the Manager's Lead-related dashboard metrics.

T060 remains incomplete; this dashboard coverage does not verify every NULL-team quarantine path or
full F03 team scope.

### Latest overall harness run — 2026-12-14 (T060 NULL-team stage mutation)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 150/150 pass, 0 fail.
- Integration run 2: 150/150 pass, 0 fail.
- `T060 Manager cannot change the stage of a NULL-team Lead or create side effects` passed in both
  integration runs. The test verifies a non-disclosing 404 and unchanged Lead, stage history,
  activity, and audit state.

T060 remains incomplete pending the other listed paths and full F03 NULL-team exclusion verification.

### Latest overall harness run — 2026-12-14 (T060 NULL-team Lead update)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 151/151 pass, 0 fail.
- Integration run 2: 151/151 pass, 0 fail.
- `T060 Manager cannot update a NULL-team Lead or create an audit event` passed in both integration
  runs. The test verifies a non-disclosing 404 and unchanged Lead/version and audit state.

T060 remains incomplete pending the other listed paths and full F03 NULL-team exclusion verification.

### Latest overall harness run — 2026-12-14 (T060 NULL-team archive)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 152/152 pass, 0 fail.
- Integration run 2: 152/152 pass, 0 fail.
- `T060 Manager cannot archive a NULL-team Lead or create side effects` passed in both integration
  runs. The test verifies a non-disclosing 404 and unchanged Lead, related history, activity, and
  audit state.

T060 remains incomplete pending the other listed paths and full F03 NULL-team exclusion verification.

### Latest overall harness run — 2026-12-14 (T060 Counselor stage isolation)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 153/153 pass, 0 fail.
- Integration run 2: 153/153 pass, 0 fail.
- `T060 owning Counselor cannot change the stage of a NULL-team Lead or create side effects` passed
  in both integration runs. The test verifies a non-disclosing 404 and unchanged Lead, stage history,
  activity, and audit state.

T060 remains incomplete pending the other listed paths and full F03 NULL-team exclusion verification.

### Latest overall harness run — 2026-12-14 (T060 Counselor NULL-team Lead update)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 154/154 pass, 0 fail.
- Integration run 2: 154/154 pass, 0 fail.
- `T060 owning Counselor cannot update a NULL-team Lead or create an audit event` passed in both
  integration runs. The test confirms a same-team update remains allowed and NULL-team update returns
  a non-disclosing 404 without changing the Lead/version or audit state.

T060 remains incomplete pending the other listed paths and full F03 NULL-team exclusion verification.

### Latest overall harness run — 2026-12-14 (T060 Manager NULL-team duplicate scope)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- Initial integration run after adding the Manager duplicate cases: 153/154 pass, 1 fail. The failure
  was an assertion expecting the input phone format instead of the API's normalized format.
- After correcting the assertion for normalized Vietnamese phone numbers: Unit 22/22 pass;
  Integration run 1: 154/154 pass; Integration run 2: 154/154 pass.
- `NULL-team legacy contacts do not trigger create or edit duplicate confirmation for Counselor or
  Manager` passed in both corrected integration runs, including Manager create and contact edit.

T060 remains incomplete pending the other listed paths and full F03 NULL-team exclusion verification.

### Latest overall harness run — 2026-12-14 (T060 owning Counselor update isolation)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- Unit: 22/22 pass, 0 fail.
- Integration run 1: 155/155 pass, 0 fail.
- Integration run 2: 155/155 pass, 0 fail.
- `T060 owning Counselor cannot update a NULL-team Lead or create an audit event` passed in both
  integration runs.

T060 remains incomplete pending the other listed paths and full F03 NULL-team exclusion verification.

### Latest overall harness run — 2026-12-18 (T060 handover visibility)

Node.js: **22.23.5**. These are overall harness results; they do not establish completion of T060
or full F03 team scope.

- An earlier integration run in the supplied log completed 163/164 with 1 failure. The failure
  details were not present in the captured excerpt.
- The subsequent two integration runs completed 164/164 each, with 0 failures. Unit tests passed
  22/22.
- `PA5 F03 handed-over Lead leaves former Counselor scope and remains visible to its new owner and
  Manager` passed as integration test 123 in both successful runs. It confirms the former owner
  cannot read the Lead while the new owner and Manager retain access.

This verifies the added handover-visibility case only. T060 remains incomplete pending other feature
owners' NULL-team scope paths and full F03 quarantine verification.

### Latest overall harness run — 2026-12-19 (cross-team handover service)

Node.js: **22.23.5**. Unit tests passed **22/22**. Integration run 1 passed **167/167** and
integration run 2 passed **167/167**, both with 0 failures. In both integration runs, these direct
service tests passed:

- `PA5 F03 handover request and rejection preserve source Lead scope and related work`
- `PA5 F03 handover approval moves Lead and only open related work to destination Counselor`
- `PA5 F03 handover approval rolls back all changes when transactional audit fails`

This verifies the persistence/service slice only; at the time of this run, handover API routes and
UI were not connected. T060/full F03 NULL-team quarantine remains incomplete.

### Latest overall harness run — 2026-12-19 (cross-team handover HTTP API)

Node.js: **22.23.5**. Unit tests passed **22/22**. Integration run 1 passed **168/168** and
integration run 2 passed **168/168**, both with 0 failures. The `PA5 F03 cross-team Lead handover
HTTP routes enforce Manager scope and decisions` test passed in both runs, covering request
creation, destination-team pending list privacy/scope, role and team authorization, rejection,
approval with a destination-team owner, invalid owner rejection, and repeated-decision conflict.

The migration/service and HTTP route slices are verified by the supplied isolated harness output.
At the time of this run, the handover UI was not yet implemented. The UI has since been added;
manual UI/runtime verification is not represented by this harness result. T060/full F03 NULL-team
quarantine remains incomplete.

### Latest overall harness run — 2026-12-19 (T060 NULL-team handover isolation)

Node.js: **22.23.5**. Unit tests passed **22/22**. The supplied transcript includes a preceding
integration excerpt at **169/169**; the subsequent full harness completed two integration runs at
**170/170** each, with 0 failures. In both full runs, `PA5 F03 T060 a Manager cannot request
cross-team handover for a NULL-team Lead` passed. It confirms a non-disclosing 404 and no change to
the Lead, related work, handover-request records, or handover audit events.

This verifies the NULL-team handover-request isolation case only. T060 remains incomplete pending
the other feature owners' NULL-team scope paths and full F03 quarantine verification. Manual UI
verification remains separate from this harness result.

1. **T056 — verified above.** Create a Lead as an in-scope Manager and as a Counselor. Confirm the
   server derives `team_id` from each creator's current active team; client-supplied team identifiers
   cannot override it.
2. **T057 list/detail/quick-search slice — verified above.** Confirm Manager Lead visibility always
   follows `team_id`, including when `owner_id` is null. Confirm Counselor scope follows `owner_id`
   and NULL-team Leads remain excluded. Assignment to a Counselor from another team remains a
   separate pending check.
3. Assign a Lead to another active Counselor in the same team. Confirm only `owner_id` changes,
   open work/history transfers according to the approved policy, and the Lead's `team_id` remains
   unchanged. Confirm staff membership changes do not silently move Leads.
4. Verify unresolved Leads with `team_id = NULL` remain retained and inaccessible to Manager and
   Counselor team-scoped list/detail/search, duplicate checks, counts, dashboard/report, AI context,
   assignment, and mutation paths. Confirm owner/creator/current membership cannot bypass the
   quarantine.
5. Only after scenario 4 passes, exercise F02 disbandment with Leads owned and unassigned in the
   team. Confirm the shared transaction clears the disbanded team's `team_id`, preserves `owner_id`
   and historical records, and rolls back the Lead change if any required F02 effect fails.
6. Before optional per-Lead backfill, review row-level evidence and candidate mappings. Backfill
   only when direct historical evidence proves that Lead's team and a row-level mapping is
   approved; do not infer from owner, creator, or current membership. No default team is allowed.

### Approved legacy isolation decision — 2026-12-13

The seven legacy Leads whose team is unresolved remain unchanged with `team_id = NULL`; do not
delete them, change `owner_id`, or infer a team from owner, creator, or current membership. Full
F03 team scope may be enabled after every team-scoped CRM path excludes NULL-team Leads and the
isolation cases above pass. T055/migration 0017 is optional per-Lead backfill only after direct
historical evidence and approval; it is not required to activate team scope. Until the isolation
tests pass, full F03 scope remains unverified and F02 disbandment must remain unavailable.

### T053 legacy Lead inventory and mapping procedure — verified 2026-12-13

**Read-only result**: The configured `DATABASE_URL` matched the required localhost endpoint for
`nexus_crm_manual_test`; the connection confirmed that database name. Every inventory query ran in
a `READ ONLY` transaction and each transaction ended with `ROLLBACK`.

**Prior attempt, 2026-12-12**: Docker daemon access was denied while checking
`nexus-crm-pa5-manual-test`, so that attempt did not verify the target database or query it. The
verified inventory below is the successful read-only run on 2026-12-13.

- Inventory covered 7 Leads: **0 proven mappings/candidates; all 7 remain unresolved**.
- `lead_assignment_history` contains 10 events across 6 Leads. It records owner changes, not the
  Team ID at the time of each event.
- There are 6 Lead audit events; they do not establish team association. No user audit events
  establish historical team-membership changes.
- The schema has no staff/team membership-history table. It has 0 disbandment snapshots.
- No inference was made from `owner_id`, `created_by`, or current membership. No Lead IDs,
  personal information, credentials, or Lead content are recorded here.

This inventory does not approve any row-level mapping. Do not create migration 0017 or backfill in
this inventory task. Under the 2026-12-13 decision, full F03 team scope is gated on tested
NULL-team isolation across all required paths, not on mapping/backfill. T055 remains optional for
any Lead that later has direct historical evidence and an approved mapping.

#### Verify the destination before any query

1. Inspect the already-running container `nexus-crm-pa5-manual-test` without starting or stopping
   containers. Confirm the PostgreSQL 16 image, running state, no Docker Compose project/service
   labels, and exactly the `127.0.0.1:55433` host binding. If any value differs or cannot be read,
   stop without connecting.
2. Connect only to database `nexus_crm_manual_test` through that verified loopback binding. In the
   first read-only transaction, confirm `current_database() = 'nexus_crm_manual_test'` and
   `transaction_read_only = on`. If either assertion fails, roll back and stop. Never fall back to
   the Compose database, another local database, shared, or production data.
3. Keep all follow-up inventory queries in read-only transactions and select only the minimum Lead
   identifier plus historical evidence references required for review. Do not select or export
   names, emails, telephone numbers, dates of birth, or other personal data into repository files.

#### Evidence standard

Accept a candidate only when a reliable, timestamped historical artifact directly links that
specific Lead ID to that specific Team ID at the relevant time. Examples are a provenance-verified
historical snapshot/export containing both IDs, or an immutable Lead audit event whose entity ID is
the Lead ID and whose recorded change explicitly includes the Team ID. A reviewer must be able to
trace the source artifact and event/row without copying personal data into this repository.

Do **not** derive team from `owner_id`, `created_by`, an owner's current or historical team
membership by itself, current team membership, workload, timestamps, stage, or other heuristics.
The live Lead rows had a nullable `team_id`, but all seven values were NULL. The inspected
`lead_assignment_history` records owner changes (`from_owner_id`/`to_owner_id`) rather than team
association. The six Lead audit events did not explicitly establish a Team ID for a Lead; the
audit table's existence alone is not evidence.

#### Safe candidate register and approval gate

Keep a restricted review register with only these columns: `Lead ID`, `Candidate Team ID`,
`Evidence source/reference and event time`, `Reviewer`, `Decision`, and `Decision date`. Do not add
person names, emails, phone numbers, or evidence payloads. Mark every unreviewed row `Pending`;
only an authorized reviewer may mark a mapping `Approved` or `Rejected`, with a traceable evidence
reference. Never apply a candidate during T053. Only separately authorized, approved rows may
enter an optional later backfill; unsupported or unresolved Leads stay unmapped and no default team
is used. Full F03 team scope instead requires tested quarantine of all NULL-team Leads across the
team CRM access paths.

The candidate register is not populated because the verified inventory found zero proven
mappings. All seven Leads remain unresolved. No mapping is approved; do not create migration 0017
or backfill them. Full F03 team scope may be enabled only after the required NULL-team quarantine
is implemented and tested; mapping approval is not a prerequisite.

## PA5 F03 T060 full NULL-team quarantine verification — 2026-12-25

Harness: `bash src/backend/scripts/test-docker.sh`; Node.js `22.23.5` in the isolated harness container.

- **Unit:** 22 tests passed, 0 failed.
- **Integration, run 1:** 174 tests passed, 0 failed.
- **Integration, run 2:** 174 tests passed, 0 failed.
- Coverage includes Lead CRUD/search/count/duplicate, Manager and Counselor dashboard metrics,
  interactions and activity visibility, follow-up tasks, appointments, AI draft context, Lead
  conversion, trial results, registration listing/cancellation and class enrollment, Enrollment
  board Lead-name visibility, assignment/workload, owner-only handover, and disband clearing with
  rollback/commit preservation.
- T060 is complete for the current F03 scope. This does not enable F02 team disbandment; its route
  remains gated pending the separate Manager history/caveat UI verification.
