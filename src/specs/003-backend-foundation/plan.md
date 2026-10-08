# Plan: Backend foundation

**Date**: 2026-10-04 | **Branch**: feat/backend-foundation | **Spec**: [spec.md](spec.md)

## Technical Context
JavaScript ESM/Express/pg/PostgreSQL 16, existing packages, Node 22 container when host lacks Node.
Node built-in test runner avoids adding a test framework. Existing pool/query/tx and module layout retained.
Dedicated disposable PostgreSQL instance/database only for integration checks; no shared data cleanup.

## Constitution Check
PASS: user authorized BE-04–06; scope limited to runtime/migrations/harness; no new CRM functionality.
Preserve legacy schema/data, secrets, real auth fixtures and exact BE dependency order.

## Implementation
BE-04: config reader plus env validation; structured allowlisted logger/request IDs, common errors,
app factory with readiness dependency; server start/shutdown and bounded pool.
BE-05: migrations/0001 snapshot of current schema, ledger/checksums/advisory lock/transaction,
explicit legacy compatibility baseline, guarded repeatable dev seed; DB lifecycle documentation.
BE-06: unit tests + real Postgres integrations; dedicated-test marker, test URL guard,
fixtures with bcrypt and login request helper, cleanup only fixture organization(s).

## Structure
src/backend/src/{config,middleware,utils,db,app.js,server.js}; src/backend/tests/{unit,integration,helpers};
src/backend/package.json/lock; src/backend/README.md; this feature's spec/plan/tasks and evidence.

## Verification
Config/body/health/error/startup/shutdown; migration clean/replay/concurrency/rollback/checksum/legacy;
seed twice without password reset; guard rejection; fixture login; repeated independent suites.
Any container created for testing is removed after verification. Runtime evidence is separate from UI/AI.
