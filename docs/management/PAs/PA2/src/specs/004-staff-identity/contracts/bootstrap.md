# Administrator bootstrap CLI

From `src/backend`: `npm run db:bootstrap`. Requires migrations applied, runtime config,
`ALLOW_ADMIN_BOOTSTRAP=true` and environment-only `BOOTSTRAP_ORG_NAME`, `BOOTSTRAP_FULL_NAME`,
`BOOTSTRAP_EMAIL`, `BOOTSTRAP_PASSWORD`. Never put credentials in command arguments or Git.
Names trimmed, nonblank, max 200 chars; email trim/lowercase and valid (max 254 chars);
password at least 12 characters, at most 72 UTF-8 bytes. No automatic schema migration.

Success exit 0, fixed message: created or existing unchanged; no IDs/emails/passwords/hashes/tokens.
Failure exit 1, fixed bootstrap_failed event. Refuse missing opt-in/invalid input before DB work;
transactionally refuse multiple organizations, conflicting identity, or existing staff without the
requested active Admin. One existing empty organization may receive its first Admin; its name stays.
Repeats validate input but never reset credentials. No public endpoint or account recovery flow.
