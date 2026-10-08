# Backend foundation runbook

CWD for npm commands: `src/backend/`. Runtime used in verification: Node 22; PostgreSQL 16.
Install locked packages with `npm ci`. Copy `.env.example` to `.env`, set DATABASE_URL and a
random JWT_SECRET of at least 32 characters. Missing/invalid config fails without printing values.

## HTTP lifecycle

`npm start` / `npm run dev`. `/api/health` and `/api/health/live` check liveness;
`/api/health/ready` runs bounded SELECT 1 and returns 503 on DB failure.
Readiness does not certify that migrations are current. JSON limit 1 MiB; errors include
message/code/requestId, field errors where safe. Logs contain operational metadata only.
SIGTERM/SIGINT drains HTTP and closes pool; exceeded SHUTDOWN_TIMEOUT_MS forces process exit.

## Database lifecycle

- Fresh DB: `npm run db:migrate`. Applies existing-schema snapshot 0001 transactionally,
  then future ordered migrations. No automatic reset/drop or production demo seed.
- Existing unversioned DB: review/backup its data first; run
  `npm run db:migrate -- --baseline-existing`. Adoption compares columns, constraints and
  indexes against a temporary expected schema; incompatible/extra/partial tables fail.
  Successful adoption records 0001 without replacing existing records.
- Repeat migration: no-op for applied versions. Ledger stores checksums; never edit/remove an
  applied shared migration. Append a later version; out-of-order files fail. Advisory lock
  serializes concurrent runs; each failed migration rolls back SQL and its version record.
- Failure recovery: fix a not-yet-applied migration or connection issue and rerun. Earlier committed
  versions remain. The empty ledger may remain after initial failure; inspect it, do not reset data.
  No automatic down migration; roll forward with reviewed SQL. Destructive files are rejected.
- `src/db/schema.sql` is a legacy reference; versioned files under `src/db/migrations/` are applied.
  Snapshot preserves preexisting tables, not new business functionality; later BE tasks refine schema.
- Demo only: `ALLOW_DEMO_SEED=true npm run db:seed` with NODE_ENV=development/test and a
  synthetic DB. Known demo emails from the existing app are retained; demo password is
  `synthetic-demo-password`. Repeat preserves accounts/passwords; partial account set fails.
  Never run seed against real data; production mode refuses it even with ALLOW_DEMO_SEED=true.

## Tests — BE-06

With Docker only (host Node is optional), from repository root:
```bash
bash src/backend/scripts/test-docker.sh
```
Creates a unique disposable PostgreSQL with no published port/shared volume, installs the lockfile
as your UID, runs unit + integration + repeated integration, then removes its own container on exit.
Images: node:22-bookworm-slim, postgres:16-alpine. Synthetic test credentials are confined to that DB.

With Node ≥22 installed, from `src/backend/`:
```bash
npm ci
npm test                 # alias for test:unit; no running DB required
npm run test:unit
TEST_DATABASE_URL=postgres://crm_test:synthetic-test-only@127.0.0.1:55432/nexus_crm_test npm run test:integration
```
The integration command requires a separately provisioned synthetic DB, not the Compose dev DB.
Mark that DB explicitly after verifying it is disposable:
```sql
COMMENT ON DATABASE nexus_crm_test IS 'nexus-crm:isolated-test:v1';
```
Guard requires test mode, identical DATABASE_URL/TEST_DATABASE_URL, loopback host, *_test database,
no URL options, actual database name and marker. An existing different DATABASE_URL is rejected.
Integration tests create random isolated schemas/organizations, remove only their own fixtures,
and re-check the marker before cleanup. Failure exits nonzero; no automatic reset command exists.
Do not label a real/shared DB as test. Interrupted runs may leave synthetic fixtures; dispose only
the separately created test instance instead of resetting a shared DB.

Fixtures include two teams/Admin/Manager/Counselors; HTTP login uses real bcrypt/password/token
issuance. Helpers are under tests/helpers. AI keys are disabled in the runner; no auth bypass,
full DB mocks, real contacts or live AI. Unit tests isolate readiness failure/timing only.
These are foundation checks, not BE-07+ auth/RBAC/CRM or full-stack acceptance.
