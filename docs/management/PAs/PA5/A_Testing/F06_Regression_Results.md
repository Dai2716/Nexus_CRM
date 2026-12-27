# PA5 Manual Regression Results — F06 Activity and Task Management

Date: 2026-12-20, Asia/Ho_Chi_Minh. Performed by: Tran Ngoc Truc Ly.
Reviewer: Nguyen Quang Huy. Scope: F06 regression after F09 integration.

**Pass — the following manual synthetic flows were observed through the real UI/API.** The database was the
guarded, disposable F09 UI test database, not the application's development/shared database. This is focused
regression, not full F06 acceptance.

| Flow | Actual result |
|---|---|
| Interaction timeline | Owning Counselor added Call summary `F09 regression synthetic consultation`; it appeared in the Lead timeline with the actor/time. |
| Create follow-up | Created `F09 regression follow-up`, due 2026-12-23 14:00; Lead detail showed todo and the correct assignee. |
| Reschedule | Rescheduled to 2026-12-24 14:00 with a synthetic reason; the existing task reflected the changed deadline. |
| Complete | Added outcome `Synthetic follow-up completed after F09 quota exhaustion`; UI showed Status: done and the completion outcome. |
| Overdue | A uniquely named synthetic past-due todo task was inserted only after verifying the isolated database marker. Reload showed `OVERDUE`, the past deadline, assignee and normal actions. |
| Appointment conflict | After deliberately moving the synthetic Lead new → contacted → consulting, tried a trial appointment overlapping the existing 2026-12-21 11:48–12:48 slot. The UI displayed the conflicting interval and Counselor without creating another appointment. |
| Successful appointment | Changed the request to 2026-12-22 14:00–15:00, Synthetic Room. Appointment and call-reminder information appeared in the Lead timeline. |
| F09 context integration | Placement/trial results and future course-bound appointments supplied F09 options; selected trial details appeared in labelled mock output. Exhausted AI allowance did not disable the F06 operations above. |

These deliberate interaction/task/stage/appointment writes are F06 regression actions. They are separate from
the F09-only snapshot assertions, which verify generation/rewrite do not alter those business records. API
integration also checks no stored draft/history/audit-content writes, scope isolation, transaction rollback and
provider failure behavior. See [F09 execution results](F09_Execution_Results.md) and the dated verification record.

## Team-Scope Regression — 2026-12-21
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy

**Defect found:** Lead list, detail, search, stage, F05, F09 and the dashboard used the F03 team scope (`leadTeamReadScopeClause`), but the F06 flows still used owner-based scope. A Counselor could create interactions, tasks and appointments for a quarantined Lead without a team (NULL-team), and a Manager could act on an ownerless Lead of another team. F04 trial results had the same gap.

**Fix:** `lead-interaction.service.js` (read and create), `task.service.js` (create, list, detail, reschedule, complete, cancel), `appointment.service.js` (schedule and schedule list), the activity list in `crm.routes.js` and `trial-result.service.js` now use the team scope. Tasks and appointments linked to a NULL-team Lead are hidden. Former-owner timeline access remains limited to Leads that still have a team.

| Check | Actual result |
|---|---|
| NULL-team Lead: read/create interaction, activity list | Denied (403/404); activity list empty |
| NULL-team Lead: create, list, read, reschedule, complete, cancel task | Denied or hidden |
| NULL-team Lead: schedule appointment, record trial result, schedule list | Denied; appointment not listed |
| Records after denied requests | No new activity, task, appointment, trial result or audit row |
| Manager on another team's ownerless Lead | Interaction, task and appointment requests denied, no writes |
| Manager on own team's ownerless Lead | Interaction created (201) |

Evidence: [f06-team-scope.test.js](../../../../../src/backend/tests/integration/f06-team-scope.test.js), two integration cases. Full backend run on an isolated PostgreSQL 16 test database: integration 203/203 PASS, unit 134/134 PASS. This closes the F06 part of the NULL-team quarantine; F03 T060 (Lead Management coverage) remains with its owner.

## M3 Appointment Integration — Final Test Result
Performed by: Lam Tuan Khanh (M3) | Reviewer: Phan Le Thanh Nhan (M2)

All F06 appointment integration checks assigned to M3 passed in the final test run. Actual results matched expected results. Issues found before the final run were fixed and retested.

| Check | Result |
|---|---|
| Record a result on an eligible scheduled placement/trial appointment | Pass |
| Reject a result for a cancelled or future appointment | Pass |
| Reject duplicate result creation for a completed appointment | Pass |
| Enforce appointment/result team and organization scope | Pass |
| Roll back result and appointment changes when audit/timeline persistence fails | Pass |

Related F04 execution summary: [F04_Execution_Results.md](F04_Execution_Results.md).
