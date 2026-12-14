# Implementation Plan: Lead Management

**Branch**: `feat/lead-management` | **Date**: 2026-11-05 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification in this directory. Scope is BE-21–24, with the global search experience requiring a later frontend handoff; prerequisite BE-11–14 and BE-18–20 remain separate roadmap tasks.

## Summary

Deliver scoped lead creation, list/detail/edit/archive, assignment, discovery, and stage transition/history for Counselors and Managers. Keep the existing JavaScript ESM, Express, PostgreSQL and React application structure. Use explicit lead domain operations for authorization, duplicate confirmation and state changes; the generic CRUD helper currently permits physical deletion and cannot express the required team scope or transition invariants. Preserve legacy data and stop before any stage-value conversion unless an approved mapping is recorded.

## Technical Context

**Language/Version**: JavaScript ESM; Node.js >=22.
**Primary Dependencies**: Express 4, pg, Zod; React + Vite for staff-facing UI integration.
**Storage**: PostgreSQL 16; versioned SQL migrations under `src/backend/src/db/migrations/`.
**Testing**: Existing Node test harness (`src/backend/tests`), isolated synthetic PostgreSQL integration DB, and the existing frontend toolchain. No test files or runs are part of this planning turn.
**Target Platform**: Staff web application and REST API.
**Project Type**: Full-stack web application; the BE-21–24 delivery sequence is backend-first, with UI integration scheduled through the roadmap's integration handoff.
**Performance Goals**: Inherit the approved BE-03 targets: lead list/timeline p95 <=500 ms at 10 concurrent requests on 10,000 synthetic leads, measured under BE-49; no performance claim is made here.
**Constraints**: Preserve org_id isolation and existing rows; retain current stack and auth; enforce current role/team scope at the data operation; parameterized SQL and action allowlists; no hard delete; no unapproved mapping of legacy statuses; honor Asia/Ho_Chi_Minh date ranges. Implementation is gated on BE-11–14 and BE-18–20 completion.
**Scale/Scope**: Counselor and Manager lead workflows, scoped lead discovery, duplicate detection/confirmation, and immutable stage history. One BE task per implementation turn (BE-21, then BE-22, BE-23, BE-24); this plan does not combine those implementation authorizations.

## Constitution Check

**Before design**

- PASS — Traceable scope: BE-21–24, approved DEC-02/03/04/08, BE-03 contract, and the Lead Management spec.
- PASS — Authorization: authenticated current role/team; counselor owner scope and manager team scope on reads, counts, search and mutations; client filters only narrow scope.
- PASS — Data safety: keep org boundaries, additive migrations, archive instead of hard delete, no implicit stage conversion, and no duplicate auto-merge.
- PASS — Transaction boundaries: successful stage/current-state/history/audit changes must commit together when BE-14 transaction-aware audit is available; stale or invalid transition leaves all unchanged.
- PASS — Existing stack/minimal change: extend current Express CRM and React layout only as the appropriate BE/FE task is authorized; use the existing pg transaction and validation conventions.
- GATE — Do not begin BE-21–24 until BE-11–14 and BE-18–20 are complete. Do not transform legacy stage values until DEC-04 mapping is reviewed and approved for the actual existing data.

**After design**

- PASS — Data model and API contract preserve organization/owner/team boundaries and separate stage actions from general edits.
- PASS — Duplicate checks warn and require explicit confirmation; never auto-merge, overwrite, or expose an inaccessible record.
- PASS — Stage history is append-only; transition and audit writes share a transaction.
- GATE — Apply the same prerequisite and migration-review gates during task breakdown and implementation; do not treat this plan as authorization to skip dependency tasks.

## Design Decisions

See [research.md](research.md) for evidence and alternatives. Core decisions:

1. Add explicit lead domain services/routes rather than expanding the generic CRUD helper for business transitions.
2. Persist team scope on the lead, independent of current owner, per DEC-08; owner and team filters narrow the caller's scope.
3. Use a soft archive marker and exclude archived leads from default lists/search. No physical delete endpoint.
4. Use dedicated stage transition and history operations with expected-current-stage checks and required reason validation.
5. Require a second explicit confirmation for a detected learner phone/email duplicate. First attempt has no write; confirmation rechecks before committing.
6. Keep legacy status values untouched until their mapping is approved; migration review must document current row counts/values and a safe mapping before conversion.

## Project Structure

### Documentation (this feature)

```text
src/specs/005-lead-management/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── lead-api.md
```

### Source Code (repository root)

```text
src/backend/src/
├── db/migrations/              # append-only schema upgrades
├── middleware/                 # existing auth/audit; shared permission dependency BE-11–14
├── modules/crm/                # lead routes and explicit domain service
└── utils/                       # shared helpers; generic CRUD not used for lead mutations

src/backend/tests/
├── unit/                        # validation, scope, transition rules
└── integration/                 # isolated PostgreSQL/API behavior

src/frontend/src/
├── components/Layout.jsx        # later handoff: persistent quick search entry point
└── pages/                       # lead list/detail/form and pipeline history UI
```

**Structure Decision**: Retain the existing single backend + frontend project. Add lead-specific behavior under the current CRM module and migrations under the versioned migration directory. This planning feature documents the frontend dependency; implementation sequencing remains controlled by BE-21–24 and later frontend integration authorization.

## Complexity Tracking

No constitution violations. The explicit lead service is required because the shared CRUD helper allows physical deletion and lacks the required transition, confirmation, and team-scoping semantics.

## PA5 F03 target-model implementation gate

Every new Lead must receive an active `team_id` from the authenticated actor's server-validated
scope, even when the Manager leaves `owner_id` null. Manager authorization uses `team_id` for all
Leads; the PA3 ownerless organization-wide exception is superseded by the PA5 decision. Counselor
authorization remains based on `owner_id`. Feature 006 owns the implementation-facing contract;
this feature retains the aligned target model.

For legacy data, add the nullable same-organization team reference without forcing an inferred
backfill. Populate only mappings supported by reliable historical evidence. Keep unresolved rows
unmapped during transition and gate full F03 Manager scope on an authorized mapping; do not infer
from current owner/creator, assign a default team, or make the field globally `NOT NULL` because
F02 disbandment intentionally clears it. Feature 006 coordinates the migration and F02 handoff.
