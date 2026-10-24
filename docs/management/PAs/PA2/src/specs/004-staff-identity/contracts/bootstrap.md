# Initial Manager account bootstrap CLI

From `src/backend`: `npm run db:bootstrap`. Requires migrations applied, runtime config,
`ALLOW_MANAGER_BOOTSTRAP=true` and environment-only `BOOTSTRAP_ORG_NAME`, `BOOTSTRAP_FULL_NAME`,
`BOOTSTRAP_EMAIL`, `BOOTSTRAP_PASSWORD`. Never put credentials in command arguments or Git.
Names trimmed, nonblank, max 200 chars; email trim/lowercase and valid (max 254 chars);
password at least 12 characters, at most 72 UTF-8 bytes. No automatic schema migration.

Success exit 0, fixed message: created or existing unchanged; no IDs/emails/passwords/hashes/tokens.
Failure exit 1, fixed bootstrap_failed event. Refuse missing opt-in/invalid input before DB work;
transactionally refuse multiple organizations, conflicting identity, or existing staff without the
requested active Manager. The Manager must be assigned to a team in the organization. One existing
empty organization may receive its first Manager; its name stays. A legacy Admin record must be
explicitly mapped to Manager before this target bootstrap is used.
Repeats validate input but never reset credentials. No public endpoint or account recovery flow.
