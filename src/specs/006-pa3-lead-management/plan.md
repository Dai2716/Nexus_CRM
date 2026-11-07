# Implementation Plan: PA3 Lead Management

**Branch**: `006-pa3-lead-management` | **Date**: 2026-11-05 | **Spec**: [spec.md](spec.md)

## Summary

Implement the eight PA3 Lead Management use cases (UC-LM-01–08) inside the existing Nexus CRM Express, PostgreSQL, and React application. Deliver the workflows and their persistence as the Part E functional group, then capture end-to-end evidence and a demo.

This plan is a proposal, not authorization to modify production behavior. It assumes the user-approved policies in [attention.md](attention.md). Remaining design gates are listed below; settle them before the dependent schema/API work.

## Current project constraints

- Backend routes are mounted from `src/backend/src/modules/crm/crm.routes.js`; lead CRUD currently uses generic `makeCrud` and accepts fields including `status` and `owner_id`.
- `src/backend/src/db/schema.sql` and immutable migrations under `src/backend/src/db/migrations/` define the current lead schema. Leads store one `interested_course_id` and legacy statuses: `new`, `contacted`, `trial_scheduled`, `qualified`, `converted`, `lost`.
- `src/backend/src/db/pool.js` exposes `query` and `tx`; conversion already creates a student and updates the lead in a transaction.
- `src/backend/src/utils/scope.js` provides organization/role row scoping. Derive actor, org, role, and team from the authenticated session, never request data.
- `src/backend/src/middleware/audit.js` currently writes after the response finishes, separately from business mutations. That mechanism alone cannot provide atomic audit/history.
- Tasks exist in `tasks` and are assigned through `assignee_id`; inspected source does not establish appointment persistence or an in-app notification service. Verify whether those dependencies exist elsewhere before designing their handover implementation.
- The frontend uses React Router and a shared Axios client. `src/frontend/src/App.jsx` declares the `/leads` route; extend the existing app and component conventions.
- PA3 deliverables live under `docs/management/PAs/PA3/`; the implementation report and Spec Kit artifact index are still templates.

## User-approved decisions carried into implementation

- Canonical lead stages: New, Contacted, Consulting, Trial, Enrolled, Lost. Legacy mapping: `new`→New, `contacted`→Contacted, `qualified`→Consulting, `trial_scheduled`→Trial, `converted`→Enrolled, `lost`→Lost. Preserve conversion student links; class registration writes the Enrolled stage/history atomically with seat allocation; Enrolled is terminal. Review actual legacy row counts and exceptional values before migration.
- Transition policy follows UC-LM-05: New→Contacted/Lost; Contacted→Consulting/Lost; Consulting→Trial/Enrolled/Lost; Trial→Enrolled/Lost; Lost→New for Managers only. Require reasons entering Lost and reopening Lost.
- Required audit events share the business transaction. Audit persistence failure rolls back the mutation and required history.
- Duplicate continuation uses a single-use, five-minute token bound to actor, organization, operation, and normalized contacts. Normalize phone to Vietnamese E.164 and email to lowercase/trimmed form; include archived leads and shared-guardian contacts in checks while excluding the edited lead itself.
- Counselors create leads assigned to themselves. Managers may leave a lead unassigned or choose an active Counselor on their team. All Managers in the organization can view and assign unassigned leads; assignment targets remain limited to the acting Manager’s team.
- Only Managers may assign or reassign. All Managers in the organization can view and assign unassigned leads, but each may select Counselors only from their own team; Counselors cannot assign/reassign. Admin has no access to Lead Management.
- UC-LM-08 includes bulk assignment up to 50, workload display, handover history/note, open-task and appointment transfer, and in-app notifications.
- Workload counts active leads in New, Contacted, Consulting, and Trial. Retry post-commit notification intents through an outbox. Enrolled/Lost reassignment requires a note of at least 10 characters.
- Source review found task storage but no appointment table or in-app notification service; add the minimum required persistence/service support for appointment ownership and notification retries.
- Part D prototype evidence is provided as PNG files. Capture runtime evidence separately for Part E.
- Multiple courses of interest are supported. Archived leads are excluded from active lists/search but remain duplicate candidates. Enrolled leads cannot be archived. Restore and specialized history views are out of scope.

## Design gates before dependent implementation

1. **Stage migration data review**: option 1A selects backfilling existing `leads.status` into canonical lowercase stage slugs, without a parallel stage column. Review live status counts and exceptional rows before migration; apply the approved rule that a successful class registration sets Enrolled and writes stage history in the registration transaction; preserve the legacy mapping for existing `converted` rows.
2. **Transition policy**: approved and recorded above; implement the specified matrix and reason rules.
3. **Atomic history/audit**: approved and recorded above; use transaction-aware writes for create, edit, stage, archive, assignment, and related-work transfer.
4. **Duplicate continuation**: approved and recorded above.
5. **Assignment dependencies**: workload and retry policy approved. Source inspection found appointment and notification dependencies absent; add the minimum support required and retain completed-interaction history.
6. **PA3 traceability/evidence**: the 006-to-Vision FR crosswalk is mapped in the Vision and Part C documents. Part D prototype evidence is PNG; UC-LM-08 has an English translation. Team-owned submission evidence is deferred to T047.

## Implementation sequence

### Phase 0 — Freeze requirements and interfaces

- Complete the approved design details in `attention.md`, `data-model.md`, and `contracts/lead-api.md`; review legacy row counts before migration and settle the final appointment persistence shape during implementation design.
- Map every acceptance scenario and FR in `spec.md` to the eight Part D use cases; retain stable UC-LM IDs and reconcile the PA3 Vision FR identifiers.
- Confirm repository migration conventions and current entity schemas, especially appointment and notification dependencies.

**Exit condition**: approved stage mapping/transition rules, duplicate continuation, audit transaction semantics, workload definition, and dependency additions are explicit enough to design migrations and route payloads. Legacy data counts must be reviewed before applying the migration.

### Phase 1 — Persistence and domain services

- Add forward-only migrations under `src/backend/src/db/migrations/` to backfill `leads.status` to the approved canonical stage slugs, add archive actor/time, multi-course lead relation, stage history, and assignment/handover events. Add appointment/notification persistence only if the dependency review requires it.
- Preserve `org_id` consistency with constraints/indexes. Make history append-only at the application boundary; avoid destructive rewrites of lead, student, activity, or completed task history.
- Add lead workflow validation/services in `src/backend/src/modules/crm/` (or a focused submodule there) for stage transitions, duplicate checks, archive eligibility, assignment policy, workload calculation, and conversion integration.
- Use `tx` for lead plus course/history/audit writes that must commit together across create, edit, stage, archive, and assignment mutations. Design post-commit notification delivery so a notification failure does not silently roll back a completed ownership change.

**Traceability**: shared persistence for UC-LM-01/04/05/06/08; supports FR-002/009–016.

### Phase 2 — Lead API and authorization

- Replace generic lead mutations where necessary while keeping the existing `/api/leads` mount and shared auth/session middleware. Generic profile edits must not change owner, stage, archive state, creator, or history.
- Implement create/edit with validation, normalized contacts, multiple course IDs, optional owner-at-create policy, privacy-safe duplicate confirmation, and retry-safe failures. Duplicate checks include archived leads and shared guardian contacts.
- Implement scoped active list/detail/quick search with conjunctive filters, pagination/count consistency, and masked contact values in list responses.
- Implement explicit stage, archive, single assignment, and bulk assignment routes. Recheck current actor/team/assignee state at commit time; enforce all-or-nothing bulk behavior, maximum 50, and stale-version conflicts.
- Transfer open task/appointment assignments and persist handover/activity/audit data in the approved transaction. Trigger in-app notification delivery after commit.
- Return consistent validation, authorization, not-found, conflict, and operational errors without leaking out-of-scope lead details.

**Traceability**:

| Use case | API work |
|---|---|
| UC-LM-01 Create Lead | Create validation, owner, courses, duplicate confirmation |
| UC-LM-02 View Lead List | Scoped pagination, filters, masked contacts |
| UC-LM-03 View Lead Detail | Scope-first detail and authorized actions |
| UC-LM-04 Edit Lead | Allowlisted profile/context updates and duplicate check |
| UC-LM-05 Update Pipeline Stage | Transition service and immutable history |
| UC-LM-06 Archive Lead | Manager-only soft archive and active exclusion |
| UC-LM-07 Quick Search Lead | Bounded accessible active matches |
| UC-LM-08 Assign/Reassign Leads | Role/team policy, workload, single/bulk atomic handover, transfer, notification |

### Phase 3 — React user journeys

- Extend the existing `/leads` page and shared `src/frontend/src/api/client.js`; keep UI affordances consistent with current layout and auth context.
- Deliver create/edit form, list filters/search/paging, detail view, stage transition/reason dialog, archive confirmation, and assignment dialog with workload and bulk selection.
- Include loading, empty, no-match, validation, duplicate-confirmation, unauthorized, stale-conflict, and operational-error states. Preserve user input after correctable failures.
- Hide actions the current role cannot use, while treating backend authorization as authoritative.
- Show transfer/notification success only after the API reports committed assignment; clearly present partial notification-delivery state if the chosen design allows it.

### Phase 4 — Acceptance evidence and PA3 handoff

- Verify each UC-LM-01–08 end to end against its basic and alternate flows, including role boundaries, organization isolation, duplicate privacy, concurrency, retention, and persistence. Use agreed performance conditions for the ≤2s create/list and ≤1s bulk-50 targets; do not claim targets without measured evidence.
- Capture genuine application and persistence evidence for the selected functional group and record what was actually verified. Do not substitute prototype PNGs for runtime screenshots.
- Keep the selected group, UC IDs, source location, stack, and verified outcomes documented in this plan and [verification record](verification.md); maintain the canonical feature artifacts under `src/specs/006-pa3-lead-management/`.
- Complete the narrated demo link and source-packaging checklist only from verified team work. Keep AI usage and weekly/Jira evidence truthful; do not fabricate screenshots, logs, or test results.

## Target project areas

```text
src/backend/src/db/migrations/                 # additive schema/data migrations
src/backend/src/modules/crm/crm.routes.js      # existing CRM route mount/lead endpoints
src/backend/src/modules/crm/                   # focused lead workflow/service modules as needed
src/backend/src/utils/scope.js                 # reuse and extend only if policy needs it
src/backend/src/middleware/audit.js            # align audit with transaction design
src/backend/tests/                             # existing backend test runner, if authorized
src/frontend/src/App.jsx                       # existing /leads route
src/frontend/src/pages/                        # lead list/detail/forms
src/frontend/src/components/                   # filters, dialogs, history, assignment controls
src/specs/006-pa3-lead-management/             # requirements, contracts, plan, task tracking
docs/management/PAs/PA3/E_Implementation/      # Part E report, artifact paths, evidence
```

**Structure decision**: Extend the current Express CRM module and React application. Keep PostgreSQL as the persistence layer and use additive migrations. Add focused CRM service/UI modules only where they make lead workflows easier to maintain; do not introduce a new service or persistence technology.

## Verification and release gates

- No feature is complete until its linked UC flow, permissions, and persistence behavior are verified and evidence is captured.
- Stage, archive, assignment, related-work transfer, and audit must demonstrate their approved atomicity/failure guarantees.
- Performance claims require documented dataset size, environment, and measurement method.
- Before PA3 submission, resolve remaining team-owned T047 items: confirm the final FR crosswalk, complete Part E team sign-off, provide the demo, verify package cleanliness, and attach required submission evidence.

## Complexity tracking

No constitution exception proposed. Remaining design gates are listed above and in [attention.md](attention.md); they are explicit prerequisites, not waived by this plan.
