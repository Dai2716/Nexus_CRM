# F06/UC-003 Placement / Trial Scheduling — Implementation Record
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Field | Value |
|---|---|
| Assignment | Project Assignment 4 (PA4), Group 07 |
| Use case | F06/UC-003 — Schedule Placement / Trial Appointment |
| Traceability | FR-034 / DEC-09 |
| Implementation commit | `2c33f38` (Git author: `ltk6`) |
| Verification update | 2026-11-27; commit `8a5b894` |
| Status | API and browser UI acceptance complete |

---

## Identifier and source-of-truth note

The behavior source is the PA4 Part A [F06/UC-003 specification](../A_Revised_Use_Case_Specifications/F06/UC-003_Schedule_Placement_and_Trial.md), together with FR-034 and DEC-09. F06/UC-003 is distinct from **F03/UC-003 View Lead Detail**. The Spec Kit folder `src/specs/006-pa3-lead-management/` is an artifact/feature-directory number, not a use-case ID; it retains the eight UC-LM journeys and contains a separately traced F06/UC-003 extension under FR-034. No use-case was renamed, moved into F03, or renumbered.

## Delivered behavior

- Adds placement-test and trial-class scheduling from an eligible Lead's detail page and a scoped upcoming-appointments calendar.
- Allows Counselors to select themselves or an active Counselor from the same team; the Counselor defaults to self. Managers must explicitly select an active Counselor from their team. Administrator has no appointment-scheduling permission.
- Requires an active, in-scope Lead in `consulting` or `trial`, a supported appointment type, room, and an end time after the start time.
- Serializes conflict checks for the assigned staff member and the learner. Only `scheduled` appointments conflict. Half-open intervals (`[start,end)`) permit adjacent appointments and reject positive-duration overlap.
- Writes appointment, linked call reminder, Lead timeline activity, and audit event in one transaction. The reminder is assigned to the selected Counselor and its `due_at` equals the appointment start.
- Preserves the appointment instant and uses `Asia/Ho_Chi_Minh` for local date/time input and display. Date formatting follows the active Vietnamese/English language.
- Keeps appointment scheduling create-only; editing/rescheduling appointments is not part of F06/UC-003.

## Implementation locations

| Concern | Repository location |
|---|---|
| Additive appointment schema extension | [`0011_schedule_placement_trial.sql`](../../../../../src/backend/src/db/migrations/0011_schedule_placement_trial.sql) |
| Appointment authorization, conflict validation, reminder/activity/audit transaction, and calendar query | [`appointment.service.js`](../../../../../src/backend/src/modules/crm/appointment.service.js) |
| Route registration | [`crm.routes.js`](../../../../../src/backend/src/modules/crm/crm.routes.js), [`app.js`](../../../../../src/backend/src/app.js) |
| Lead appointment history and authorized action | [`lead-detail.service.js`](../../../../../src/backend/src/modules/crm/lead-detail.service.js) |
| Dialog, timeline, calendar, and language behavior | [`pages.jsx`](../../../../../src/frontend/src/pages/pages.jsx), [`App.jsx`](../../../../../src/frontend/src/App.jsx), [`i18n.jsx`](../../../../../src/frontend/src/i18n.jsx) |
| Focused isolated integration coverage | [`appointment-scheduling.test.js`](../../../../../src/backend/tests/integration/appointment-scheduling.test.js) |
| Canonical feature artifacts | [`spec.md`](../../../../../src/specs/006-pa3-lead-management/spec.md), [`plan.md`](../../../../../src/specs/006-pa3-lead-management/plan.md), [`tasks.md`](../../../../../src/specs/006-pa3-lead-management/tasks.md), [`verification.md`](../../../../../src/specs/006-pa3-lead-management/verification.md) |

Migration `0010` is already used by PA4 F06/UC-002 (`0010_follow_up_tasks.sql`), so the appointment extension is migration `0011_schedule_placement_trial.sql`. It is additive and reuses the existing appointment, task, activity, and audit infrastructure.

## Verification record

| Check | Result | Scope / limitation |
|---|---|---|
| Focused F06/UC-003 API acceptance | **PASS, 2/2** | Disposable PostgreSQL 16; synthetic organizations, users, leads, and appointments. Covers Counselor/Manager proctor rules, cross-team and foreign-scope denial, invalid stage/interval, staff/learner conflicts, adjacent intervals, UTC+7 instant handling, calendar/detail visibility, reminder, timeline, audit, and rollback when each of four writes fails. |
| Earlier backend integration suite | **PASS, 43/43** | Fresh marked disposable PostgreSQL 16 database; includes migrations, seed replay, lead workflows, and enrollment integration. |
| Earlier backend unit suite | **FAIL, 12/13** | The unrelated server-shutdown test observed a null child-process exit code instead of zero. See the 006 verification record. |
| Frontend production build | **PASS** | Vite 5.4.21 production build. Build success is not browser UI acceptance evidence. |
| Browser UI acceptance | **COMPLETE (team-confirmed)** | Scheduling and pre-submit dialog cancellation have recorded pass results. See the [integrated verification record](../F_Reports/Weekly_Reports.md#integrated-build-verification) and [manual UI guide](F06_UC003_UI_Test_Guide_VI.md). |

The subsequent integrated run passed 53/53 integration tests, 13/13 unit tests, and the frontend build.

All database acceptance checks used a disposable, marked test database with synthetic data; the persistent development database was not used. The temporary database/container was removed after verification.

## Known design assumption

Legacy appointments did not store an end time. Migration 0011 backfills a one-hour end time solely as a compatibility fallback for conflict evaluation. This is not a verified historical appointment duration. New appointments use the end time entered by the user. See the 006 [data model](../../../../../src/specs/006-pa3-lead-management/data-model.md) and [verification record](../../../../../src/specs/006-pa3-lead-management/verification.md).

## Related PA4 documents

- [Use-Case Model](../A_Revised_Use_Case_Specifications/Use_Case_Model.md) — inventory, FR-034 crosswalk, and identifier distinction.
- [Architecture Document](../B_Architecture/Architecture_Document.md) — service, route, persistence, and transaction traceability.
- [Changes from PA3](../Changes.md) — PA4 scope and implementation update.
- [AI Usage Report](../F_Reports/AI_Usage_Report.md) — Codex-assisted specification, implementation review, verification, and documentation activity.
