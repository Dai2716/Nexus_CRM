# BE-07 data model

- `users`: existing IDs/org/email/password_hash/full_name/role/is_active unchanged. Email nonblank,
  trimmed identity has no whitespace and exactly one @; globally unique lower(trim(email)).
  full_name nonblank; bcrypt encoded hash cost 04–31 with 53 payload characters. PA2 target roles are
  Manager and Counselor only; both require team_id. Legacy Admin records require an explicit,
  verified migration to Manager. `(org_id,team_id)` references teams.
- `teams`: existing rows plus is_active boolean NOT NULL default true, updated_at NOT NULL;
  nonblank name; unique `(org_id,id)` supports the membership FK. Deleting an assigned staff
  team fails; no implicit handover or membership deletion.
- `auth_sessions`: UUID id, user_id FK/cascade, created_at, expires_at > created_at,
  revoked_at null or >= created_at; unique `(id,user_id)` for owner-linked refresh references.
- `refresh_tokens`: original fields retained; token_hash is 64 lowercase hex characters;
  expiry > created_at and revocation >= created_at. Add nullable session_id, backfill with id;
  composite `(session_id,user_id)` FK/cascade references sessions. User/expiry/revocation preserved.

Existing organization boundaries remain; single-organization provisioning is enforced in bootstrap
and demo tooling, not by deleting tenants. Session active = unrevoked and unexpired; enforcement later.

## BE-08–10 closure (0003)

Any remaining null session_id refresh row from the bridge is backfilled preserving its original
fields; session_id becomes NOT NULL. `auth_login_limits` stores HMAC socket-IP key (64 hex),
attempts positive integer capped11, window_started_at with expiry index; no raw IP/email.
JWTs refer to session UUID via sid; no persisted raw JWT/refresh/password. Login creates a 7-day
session; refresh rotates hashed credentials with the same absolute session expiry. Logout revokes
one session; password change revokes all account sessions/refresh rows in the hash update transaction.
