# Research: Lead Management

## Decisions

### Keep lead operations out of generic CRUD

**Decision**: Use explicit lead domain operations for create, scoped read/list/search, edit, archive, assignment, stage transition, and stage history. Reuse common auth, transaction, validation and error helpers where their contracts fit.

**Rationale**: `src/backend/src/modules/crm/crm.routes.js` currently registers leads through `makeCrud` / `crudRouter`. `src/backend/src/utils/crud.js` supports physical DELETE and generic row serialization, while the feature needs soft archive, team-aware authorization, duplicate confirmation, allowlisted fields and atomic stage/history/audit writes. Extending the generic path for all these rules risks bypassing invariants.

**Alternatives considered**: Add more flags/callbacks to generic CRUD; rejected because it increases shared helper complexity and does not express a conditional confirmation or transactional state transition cleanly. Retain current lead route unchanged; rejected because it has legacy status and assignment behavior.

### Store lead team independently from owner

**Decision**: Include a lead team association, and scope Manager reads/mutations by that team while Counselors are scoped by assigned owner. Assignment validation requires an active Counselor on the same team.

**Rationale**: Approved DEC-08 says lead team is independent of owner and disallows implicit lead transfer when staff membership changes. Current `src/backend/src/utils/scope.js` derives Manager visibility through the owner's team, which cannot preserve that invariant or represent team leads without an owner.

**Alternatives considered**: Derive team from current owner at query time; rejected because it silently changes scope on reassignment/staff changes and does not meet DEC-08. Trust client-supplied team; rejected by the constitution's authorization boundary.

### Archive, do not delete

**Decision**: Use a nullable archive timestamp and actor reference (or equivalent reviewed fields), exclude archived leads by default, and retain the lead and stage history.

**Rationale**: The feature requests soft delete; BE-03 rules out generic hard-delete, and DEC-02 denies hard deletion of business/history data.

**Alternatives considered**: Physical delete or cascade; rejected because it destroys business history. Reuse stage Lost; rejected because Lost is a business outcome with its own transition reason and reporting semantics.

### Keep stage transitions explicit and transactional

**Decision**: Provide a dedicated transition operation with expected-stage input, approved DEC-04 transition validation, immutable history, and transaction-bound success audit.

**Rationale**: Contract BE-03 reserves stage changes for `POST /leads/:id/stage`; DEC-04 requires reason and transition rules, rejects stale updates, treats Enrolled as terminal, and creates no history for same-stage retry. Constitution III requires transactional state and committed audit.

**Alternatives considered**: Generic PATCH or reusing enrollment pipeline stage; rejected because generic PATCH lets clients mutate protected stage and current `pipeline_stages` belongs to enrollments.

### Duplicate warning requires an explicit second confirmation

**Decision**: When a matching normalized learner phone or case-insensitive email is found, do not write on the first request; return a safe confirmation-required response. A confirmed retry rechecks and then creates/updates. Guardian matches remain warnings; no auto-merge or overwrite.

**Rationale**: This follows the user's feature decision (2026-11-04) and approved DEC-03 normalization/guardian rules. The accepted confirmation must not reveal inaccessible match identity/contact details.

**Alternatives considered**: Block all duplicates; rejected by the user's decision. Automatically allow after displaying a warning; rejected because the user requested explicit confirmation. Auto-merge; rejected by DEC-03.

### Preserve legacy stage values without conversion (DEC-04 compatibility review, 2026-11-05)

**Decision**: No conversion is authorized for this migration. Preserve all existing `leads.status` values (`new`, `contacted`, `trial_scheduled`, `qualified`, `converted`, `lost`) and existing conversion links. Do not infer a mapping from labels. A later explicit DEC-04 approval is required before backfill, replacement, or constraints that reject legacy values. Any additive schema extension must remain valid for every legacy row.

**Rationale**: `0001_legacy_baseline.sql` constrains `leads.status` to those six legacy values; target stages are New, Contacted, Consulting, Trial, Enrolled, Lost. `qualified` and `converted` have no approved semantic mapping, and `converted` may be supported by a retained student link. The existing requirements prohibit implied destructive migration.

**Alternatives considered**: Guess `qualified`→Consulting or `converted`→Enrolled and map `trial_scheduled`→Trial; rejected because labels do not establish historical business meaning, and `converted` already links to students. A dual status/stage representation is not the final design; a temporary additive bridge may be considered only when prerequisite dependencies permit T003 and it is designed to avoid contradictory writes.

### Keep global search scoped to active leads

**Decision**: The application-wide search entry point queries the lead search contract and displays only the current user's authorized, active leads; the service applies the same predicates as the lead list.

**Rationale**: The user requested a quick global search bar for lead discovery. Contract BE-03 defines `q` over lead name/phone/email and requires scope on search/counts. Existing `Layout.jsx` is the persistent authenticated shell.

**Alternatives considered**: A separate unscoped search query; rejected because it can disclose cross-team lead data. Implement a different global index over all CRM resources; deferred because only lead discovery is in this feature.

## Repository Findings

- Current lead routes and assignment are in `src/backend/src/modules/crm/crm.routes.js`; status transitions are currently mixed into generic CRUD, while conversion remains a separate legacy route.
- Existing leads table is defined in `src/backend/src/db/migrations/0001_legacy_baseline.sql`. It lacks `team_id`, archive metadata, normalized contact columns and stage history.
- Existing scope helper is `src/backend/src/utils/scope.js`; authenticated current identity is loaded by `src/backend/src/middleware/auth.js`.
- PostgreSQL transaction callback is `tx` in `src/backend/src/db/pool.js`. Existing audit middleware writes on response completion and is not suitable for the new atomic transition unless BE-14 provides a transaction collaborator.
- Frontend shell is `src/frontend/src/components/Layout.jsx`; current `Pipeline.jsx` operates on enrollments, not lead stages.

### PA5 F03 target-model update (2026-12-12)

- Each new Lead receives the authenticated actor's active team server-side, whether `owner_id` is
  populated or null. Manager scope follows Lead `team_id`; the PA3 global ownerless-Lead exception
  is superseded by the PA5 decision. Counselor access remains owner-based.
- Backfill only from reliable historical evidence. Current owner/creator team is not proof because
  the existing model has no staff-team history or Lead team snapshot. Preserve unresolved legacy
  rows as unmapped until an authorized mapping is approved before full F03 scope. No default team.
- F02 disbandment clears only Lead `team_id`, preserving `owner_id` and Lead history. Feature 006
  owns the implementation-facing scope contract; see its [spec](../../006-pa3-lead-management/spec.md).
- API conventions and lead operations are defined in `src/specs/002-backend-api-contract/contracts/api.md`.

## Dependency and Gate Findings

- T001 verification (2026-11-05): `src/specs/ROADMAP.md` marks BE-11–14 not implemented and BE-18–20 planned; `BACKEND_WORKLOG.md` says BE-11–58 TODO and identifies BE-11 as next. Therefore the external gate fails and T003 must remain pending.
- BE-21 depends on BE-13, BE-14 and BE-20; BE-22 depends on BE-21; BE-23 on BE-22; BE-24 on BE-23. They are not complete per the roadmap.
- Stage migration mapping remains a documented business decision. The plan may design an additive, preserving schema but must not include a guessed conversion. The affected migration task requires approval of the mapping before changing persisted status data.
- FE integration for the shell search/list/detail journeys must be scheduled against the backend contract and not treated as complete by backend API documentation.
