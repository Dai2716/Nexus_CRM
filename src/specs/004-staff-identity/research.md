# Design decisions — BE-07

- Reuse users.role CHECK and users.team_id for three fixed roles/one membership; separate role/
  membership tables add no required capability. Add same-org FK and mandatory staff membership.
- Unique expression index on lower(btrim(email)) preserves original email strings; no bulk rewrite.
  Invalid/duplicate legacy data fails transactionally rather than silently changing accounts.
- Retain bcrypt (existing cost 10); validate encoded hashes rather than invent another credential
  strategy. Refresh SHA-256 storage remains; raw credentials are only processed transiently.
- Dedicated auth_sessions support logout/access revocation later; backfill existing token IDs as
  session IDs. Nullable bridge avoids an unauthorized login rewrite during BE-07.
- Environment-only, explicitly enabled bootstrap; no password CLI argument/default/logging.
  Shared transaction advisory lock with demo seed prevents concurrent duplicate organizations.
- Existing source/schema/approved contract resolve technical choices; no external research,
  new dependencies, unknown technology choice or research delegation needed.

## BE-08–10 decisions

- Close nullable bridge with additive 0003. Legacy JWTs lack sid and require re-login; valid old
  refresh cookies can rotate after backfill. No deletion of old sessions or credentials.
- Ordered user/session/token row locks prevent stale-password issuance and rotation/revocation
  races. Keep session expiry absolute, rather than extending it indefinitely through refresh.
- Fixed 10 login attempts/IP/15m including success; DB upsert gives shared atomic counters, HMAC
  protects IP values. Keep proxy trust off rather than accepting untrusted forwarded headers.
- Password change body oldPassword/newPassword; new password matches bootstrap12/72-byte limits.
- Secure cookie policy uses runtime mode/client origin; no request-header inference or new provider.

## PA5 F02 team-management decisions — 2026-12-12

- Extend this existing staff/team feature for F02; retain its completed BE-07–10 history and do
  not assign a BE task ID to the PA5 extension. Feature 012 owns registration/request state; F03
  Feature 006 owns Lead `team_id` and Lead scope.
- Only Admin directly manages teams within the Admin's organization. Manager team reads stay in
  the Manager's authorized team; Manager/Counselor team mutations are denied. A public Manager's
  initial team is the narrow system-created Feature 012 registration exception.
- Team ID is the system-generated stable `teams.id` and is never user-editable. Names are unique
  case-insensitively across active and disbanded teams; no join code is used for membership.
- Persist the final F02/UC-004 workload snapshot in exactly one `team_disbandment_snapshots` row
  per team: organization/team keys, `captured_at`, and JSONB per-Counselor metric rows plus team
  totals. Capture immediately before disband processing; do not retain a snapshot time series.
- Keep a pending membership request in the existing Feature 012 table when F02 disbands its team;
  mark it `cancelled`, reason `team_disbanded`, set its existing `decided_at`, and leave
  `decided_by` null for the system-triggered transition. F02 triggers the state change in its
  transaction; Feature 012 owns the request state and reapplication contract.
- `tx(client => ...)` and `appendAudit(client, ...)` are the existing transaction/audit
  collaborators. F02 must call transaction-aware Lead and request operations using that same
  client; no row/side effect is allowed to commit independently.
- No external research, new package, or new persistence technology is required. Physical
  snapshot and request storage choices are settled above. Implementation still requires an
  additive migration and coordinated F03/Feature 012 work; no migration is created or run here.
