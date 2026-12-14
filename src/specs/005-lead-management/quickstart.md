# Lead Management Quickstart and Validation Guide

This guide is for validation after the BE-21–24 work and its prerequisite tasks are authorized and complete. It does not assert that these routes or behaviors are implemented today. Use only the separately provisioned synthetic integration database documented in [backend README](../../backend/README.md); never use shared or real data.

## Prerequisites

1. Complete BE-11–14 and BE-18–20. Review the existing lead status values and approve a DEC-04 mapping before any conversion migration.
2. Use Node >=22 and PostgreSQL 16 with a disposable database explicitly marked by the backend test harness. Follow the existing synthetic DB guards and fixture setup.
3. Apply versioned migrations with `npm run db:migrate` from `src/backend/`. Do not reset or drop any existing database.
4. Start the API with `npm run dev` from `src/backend/` and the web app with `npm run dev` from `src/frontend/`.

## Scenario walkthrough

1. Log in as a synthetic Counselor. Create a lead with a name, usable phone or email, and allowed source. Verify its initial New stage, server-derived active team, and Counselor owner.
2. Search the lead list and application-wide search by name, phone and email. Combine stage, source and inclusive local date filters. Verify every search/count remains limited to this Counselor's leads.
3. Attempt to create a second lead with the same normalized phone or case-insensitive email. Verify a warning is returned with no write; explicitly confirm and verify exactly one lead is created. Confirm a matching shared guardian contact warns without presenting a duplicate learner.
4. Log in as a synthetic Manager. Verify results are scoped by Lead team and counselor filtering only narrows that team. Include an ownerless Lead and confirm it stays visible only to a Manager authorized for its team; attempt another team's identifier in list/detail/update/search and verify no existence or contact data is disclosed.
5. Advance a lead through allowed stages and inspect history. Verify Lost requires a reason, only Manager can reopen Lost with a reason, Enrolled is terminal, stale expected stage fails without an event, and same-stage retry adds no event.
6. Archive a lead as Manager. Verify it is retained, is omitted from default list/global search, and its stage history remains available only through authorized scoped access.

## Validation commands after implementation

From `src/backend/`, run the existing suite against the project-prescribed isolated synthetic database:

```powershell
npm run test:unit
npm run test:integration
```

Record the exact command, commit, database isolation, and PASS/FAIL/NOT RUN status in `BACKEND_WORKLOG.md`. Full-stack/browser acceptance and performance evidence are separate; performance belongs to BE-49. No tests were run during planning.

## PA5 F03 legacy team mapping gate — planned, NOT RUN

Before enabling full team-scoped authorization, inventory existing Leads and candidate evidence
without using current owner or creator membership as proof of historical team. Backfill only
row-level mappings supported by reliable historical evidence or an authorized mapping decision.
Keep unresolved legacy rows unmapped during transition; do not assign a default team. A Lead with
no Counselor owner still requires a team association. F02 disbandment is the approved lifecycle
exception that clears `team_id` while preserving `owner_id` and history. This gate has not been
executed against a database.
