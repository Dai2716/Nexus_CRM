# Research: PA4 Lead Interaction Logging and Timeline

**Feature**: [spec.md](spec.md)  
**Date**: 2026-11-27

## Decision 1 — Use the approved UC-001 as behavioral source

**Decision**: Keep the behavior aligned with PA3 F06/UC-001: Counselor and Manager actors, accessible Lead scope, Call/Meeting/Note, Call default, trimmed summary up to 2,000 characters, newest-first timeline, local HCM time, immediate UI update, atomic activity/audit write, and no hard deletion.

**Rationale**: The use case is approved and is the assigned PA4 task's source. The constitution requires feature-to-use-case traceability and resolution of business choices before implementation.

**Alternatives considered**: Infer behavior solely from the current implementation; rejected because existing code is evidence of current state, not the business source of truth.

## Decision 2 — Reuse the existing `activities` record model

**Decision**: Persist Lead interactions using existing `activities` columns; map `content` to the user-visible summary and `user_id` to the author.

**Rationale**: `src/backend/src/db/schema.sql` already defines `activities` with `org_id`, `lead_id`, `user_id`, `type`, `subject`, `content`, and `occurred_at`. The current specialized service uses the same mapping. A separate `interactions` table or migration would duplicate history without an approved requirement.

**Alternatives considered**: Add a new `interactions` table to match the PA3 use-case wording; rejected because it conflicts with the actual shared activity model and would create a second history source.

## Decision 3 — Keep role and ownership enforcement on the server

**Decision**: Permit Counselors and Managers according to existing Lead scope policy; deny Admin for Lead interaction use. Derive author from the session and recheck access for every read/write.

**Rationale**: PA3 UC-001 cites DEC-02. The existing `lead-policy.js` defaults to manager/counselor and the Lead interaction service validates role and scope. Admin remains a product role elsewhere but is not an actor in this use case.

**Alternatives considered**: Allow Admin because an admin account exists in the application; rejected because role existence is not authorization for this specific use case.

## Decision 4 — Preserve append-only history and atomic audit

**Decision**: Keep read/create interactions only; reject updates/deletes. Record `interaction.create` audit in the same transaction as the activity insert.

**Rationale**: UC-001 success guarantees prohibit hard deletion and require consistency if the interaction or audit write fails. The existing database audit helper accepts the current transaction client.

**Alternatives considered**: Permit generic activity CRUD to update/delete interactions; rejected because it can bypass the retention rule and diverge from the approved success guarantee.

## Decision 5 — Localize display using existing product language selection

**Decision**: Keep interaction UI strings in the app's existing i18n catalog and render timestamps in Asia/Ho_Chi_Minh.

**Rationale**: The current frontend already has a language switch and interaction vocabulary; this feature must not reset the product language or duplicate hard-coded text. The PA3 use case fixes the timezone.

**Alternatives considered**: Change the app's global language or force one language for this panel; rejected as outside F06/UC-001.

## Evidence inspected

- `docs/management/PAs/PA3/D_Use_Case_Specifications/F06/UC-001_Log_Lead_Interaction.md`
- `src/.specify/memory/constitution.md`
- `src/backend/src/db/schema.sql`
- `src/backend/src/modules/crm/lead-interaction.service.js`
- `src/backend/src/modules/crm/lead-policy.js`
- `src/backend/src/modules/crm/crm.routes.js`
- `src/backend/tests/integration/lead-interactions.test.js`
- `src/frontend/src/pages/pages.jsx`, `src/frontend/src/i18n.jsx`
