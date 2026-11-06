# Design decisions — BE-07

- PA2 target: retain only Manager and Counselor, each with one same-organization team. Update the
  users.role constraint and migrate any legacy Admin record to Manager through an explicit,
  verified migration; do not silently preserve a third application role. Separate role/membership
  tables add no required capability. Add same-org FK and mandatory staff membership.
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
