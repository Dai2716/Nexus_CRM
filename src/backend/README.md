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
  then 0002 staff/session constraints, 0003 auth lifecycle and later migrations. No automatic reset/drop or production demo seed.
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

## Demo data seeding

After configuring `.env` to point to a local development database, run migrations first,
then seed from `src/backend`. On an empty database, this creates a demo organization. To add
synthetic demo records to a database that already has sample data, explicitly enable the
single-organization development mode as shown below:

```powershell
npm run db:migrate
$env:ALLOW_DEMO_SEED = 'true'
$env:ALLOW_DEMO_SEED_IN_EXISTING_ORG = 'true'
npm run db:seed
Remove-Item Env:ALLOW_DEMO_SEED
Remove-Item Env:ALLOW_DEMO_SEED_IN_EXISTING_ORG
```

The same commands work on Bash with both `ALLOW_DEMO_SEED=true` and
`ALLOW_DEMO_SEED_IN_EXISTING_ORG=true` exported before the seed, then unset afterward.

The seed creates the demo organization, Admin/Manager/two Counselor accounts, a course, and
synthetic leads across New, Contacted, Consulting, Lost, and Enrolled stages with
stage/assignment history. It includes two active assigned Counselors with different workloads,
one unassigned lead, and two open tasks plus a scheduled appointment on the handover lead.
In an existing database the seed adds a dedicated synthetic team
and demo accounts/leads to its only organization; other records and accounts are left intact.
It refuses databases with multiple organizations, partial/conflicting demo accounts, or
colliding demo lead contacts. Demo emails are `admin@demo.vn`, `manager@demo.vn`, and
`tvv@demo.vn`, and `tvv2@demo.vn`; password is `synthetic-demo-password`. The run is repeat-safe: existing
complete accounts/passwords and their data are left unchanged; partial/conflicting accounts
fail. Production mode refuses the seed even when enabled. Never point this command at real or
shared data.

To reset the FG3 sample leads to their original stages and assignments before a demo, run
`npm run db:seed:reset` with the same two environment flags. This removes only verified demo
fixture leads plus their stage and assignment history, then recreates them. Demo accounts and
passwords are preserved. Do this only in a development database; related child records attached
to those fixture leads may be removed by their database cascade rules.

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

## Staff/session foundation — BE-07

Migration 0002 keeps valid legacy account/token data, rejects normalized duplicate emails, invalid
identity/hash/time fields, and missing/cross-org Manager/Counselor teams. A failure leaves 0001 and
its data intact; review legacy data securely, do not reset or rewrite an applied migration. Teams
have active state; users retain the fixed Admin/Manager/Counselor roles and one team membership.

For the initial administrator, fill the local `.env` bootstrap fields from `.env.example`, explicitly
set `ALLOW_ADMIN_BOOTSTRAP=true`, then run `npm run db:bootstrap`. Requires current migrations and
normal runtime config; works in production when deliberately enabled. Email is trim/lowercase;
names nonblank/max 200 chars; password ≥12 chars and ≤72 UTF-8 bytes. Do not pass secrets as command
arguments. Disable the flag and remove bootstrap password afterward. The CLI prints fixed outcomes
only; errors are redacted. It never creates another organization alongside existing staff or chooses
among multiple organizations. An existing empty organization is reused without renaming it. Repeat
keeps an existing matching active Admin and password unchanged; conflicts need manual review.
Bootstrap and demo seed share a transaction lock; errors roll back all new rows.

`auth_sessions` stores owner/expiry/revocation; existing refresh rows link to sessions with their
original hashes and timestamps. The BE-07 nullable bridge is closed by 0003. All refresh rows now require session_id;
BE-08–10 enforce active identity/session and implement the lifecycle below.

## Staff authentication — BE-08–10

Run migrations before starting this code. Public registration is removed; use bootstrap for the
initial Admin. `/api/auth/login` takes strict `{email,password}`, normalized email and ≤72-byte
password. `/me` returns an allowlisted current DB identity. JWT HS256 access 15m has sub/sid with
fixed issuer/audience; every private request checks current account/session, not JWT role/team.
Legacy access tokens without sid require re-login. Existing valid refresh cookies may rotate.

Login/refresh/logout require exact configured `Origin` and `X-CSRF-Protection: 1`; missing or
untrusted values return403. Frontend must add the marker to these requests; FE integration and
full-stack verification are pending. Cookies are HttpOnly/SameSite=Lax/Path=/api/auth; Secure in
production or non-local/HTTPS environments, insecure only local HTTP development/test. Logout
clears the same attributes and revokes its session, including access tokens; repeated logout204.
Refresh rotates once atomically and preserves absolute 7-day session expiry. Invalid/expired/
revoked/inactive/deleted identity401. Logout can use a rotated cookie to revoke its own session.

`POST /api/auth/change-password` requires Bearer and `{oldPassword,newPassword}`; new password
≥12 chars/≤72 UTF-8 bytes. Correct old password updates the hash and revokes all sessions/tokens
atomically;204 clears cookie and requires re-login. Wrong old401/invalid input400 leaves state intact.
Login rate is 10 attempts/socket IP/15min, successes included;429 supplies Retry-After. PostgreSQL
shares atomic counters across processes, expired counters clean lazily, and stored IP keys are
HMAC hashes. Proxy trust stays disabled; forwarded headers cannot bypass the limit.
Responses use no-store. Details: [auth contract](../specs/004-staff-identity/contracts/auth.md).
BE-11–13 still own full permissions/resource scope, account-admin mutation/session revocation and
team lifecycle; this task does not claim those safeguards or full-stack acceptance.
