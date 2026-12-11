# Implemented staff auth contract — BE-08–10

All paths under /api/auth. Body schemas strict; email trim/lowercase/max254; passwords ≤72 UTF-8
bytes. POST login `{email,password}` (password min1), refresh and logout require exact CLIENT_ORIGIN
Origin + X-CSRF-Protection: 1. Login 200/400/401/429, refresh 200/401, logout 204 idempotent.
Login limits 10 requests per socket IP per 15m, successes included; Retry-After on 429. DB storage
is shared across processes, HMAC key instead of raw IP, lazy expiration; forwarded headers ignored.

## Historical registration policy and Feature 012

The original Feature 004 statement that `register` was removed and no public account creation was
available is historical. It is superseded only for public staff registration within
`src/specs/012-public-staff-registration/` by approved PA5 DEC-13 and its 2026-12-01 Counselor
addendum in `docs/management/PAs/PA5/Staff_Registration_Decision.md`. That feature allows public
Manager registration with immediate activation and initial team creation, and Counselor
registration by Team ID with pending approval by an active Manager in that team. Public Admin
registration remains prohibited. This exception does not change the auth requirements below for
login, session lifecycle, identity validation, Origin/CSRF, or Admin authorization.

Login/refresh return `{user:{id,orgId,teamId,email,fullName,role},accessToken}` only; refreshToken
HttpOnly cookie, SameSite=Lax, Path=/api/auth, Secure except local HTTP development/test. Lifetime
7 days absolute from login; refresh single-use and does not extend session expiry. Logout clears
same attributes and revokes the linked session even when given an older rotated token.

GET me requires Bearer JWT + current active session/account; identity/role/team read from DB.
POST change-password Bearer-only `{oldPassword,newPassword}`, new min12/≤72 UTF-8 bytes; old min1;
wrong old 401, invalid input400; success204 clears cookie, revokes all sessions, requires re-login.
JWT HS256/sub/sid, issuer nexus-crm-api, audience nexus-crm, expiry 15m. Legacy sid-less tokens deny.
Missing/forged/expired/revoked/inactive/deleted identity401 with common safe envelope; cookie origin
or marker403. The former `register`-removed/no-account-creation rule is superseded for public staff
registration by Feature 012; unauthenticated private /api paths may return401. Health stays public.
Responses Cache-Control: no-store.

Frontend must add Origin/marker to cookie mutations; FE integration is not claimed here. No forgot
password/MFA/social login; permission/resource scopes BE-11+. Failure never exposes credentials.
