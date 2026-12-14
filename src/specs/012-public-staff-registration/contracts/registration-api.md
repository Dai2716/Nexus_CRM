# Public Registration API Contract

All paths are under `/api/auth`. The endpoints described here are implemented; validation results are recorded in `../quickstart.md`.

## Shared requirements

- Strict request schemas; do not accept `orgId`, `is_active`, `team_id`, `created_by`, `role=admin`, user IDs, or password hashes from public registration.
- Resolve the single organization server-side. Normalize email with trim/lowercase; preserve global normalized-email uniqueness.
- New passwords use the existing policy: at least 12 characters and at most 72 UTF-8 bytes.
- Apply exact configured Origin and `X-CSRF-Protection: 1` checks to browser state-changing requests, `Cache-Control: no-store`, and a bounded public registration rate limit keyed by socket IP.
- Never return passwords, hashes, tokens, or internal organization data.
- Registration creates an account but does not create an authenticated session. Manager signs in after registration; approved Counselor also signs in manually.

## `GET /registration/teams`

Public lookup of active teams in the single organization. Return only IDs and names; no staff, workload, customer, or audit information. The submitted Team ID is revalidated transactionally when a request is created.

```json
{
  "data": [
    { "id": "<uuid>", "name": "Admissions Team" }
  ]
}
```

## `POST /register` — Manager

```json
{
  "fullName": "Example Manager",
  "email": "manager@example.test",
  "password": "<secret>",
  "role": "manager"
}
```

Create one active Manager and one same-organization team atomically. Return `201` with allowlisted identity and team summary. No join code or session is created.

## `POST /register` — initial Counselor request

```json
{
  "fullName": "Example Counselor",
  "email": "counselor@example.test",
  "password": "<secret>",
  "role": "counselor",
  "teamId": "<uuid>"
}
```

Create an inactive Counselor with `team_id = NULL` and a pending request containing the validated `requested_team_id`, atomically. Return `202` with only the ID of the request created for that Counselor and its pending state; no account identity or credentials are returned, no session/cookie is issued, and CRM access is denied.

```json
{ "requestId": "<uuid>", "status": "pending" }
```

## `POST /registration/counselor-requests/status` — credential-verified latest status

Accept only the Counselor's normalized email and existing password:

```json
{ "email": "counselor@example.test", "password": "<secret>" }
```

Verify credentials without creating an authenticated session. Resolve only that Counselor's
latest request, ordered by `created_at DESC, id DESC`; do not accept a user or request ID. Return
only its status (`pending`, `approved`, `rejected`, `withdrawn`, `expired`, or `cancelled`). If the
latest stored request is still `pending` but its `expires_at` has passed, report its effective
status as `expired` without changing the stored row. Include `cancellationReason` only when the
status is `cancelled`:

```json
{ "status": "pending" }
```

```json
{ "status": "cancelled", "cancellationReason": "team_disbanded" }
```

Do not return request history, request/account identifiers, email, name, team details, or other
personal information. Do not set a session or cookie, activate the account, or change any request.
Apply the existing exact Origin and `X-CSRF-Protection: 1` checks, bounded public IP rate limit,
and `Cache-Control: no-store` policy to this POST request.

An incorrect password, nonexistent account, or valid credentials for a non-Counselor all receive
the same generic `401` response so the endpoint cannot be used to enumerate accounts. Use the
existing dummy-password verification behavior for nonexistent accounts. A correctly
authenticated Counselor with no request receives a generic `404` response. Return `429` under the
existing public-auth rate-limit contract.

The registration UI can use a `cancelled` response with reason `team_disbanded` to explain that
the old request ended when its team was disbanded and offer the existing credential-verified
reapplication flow. Reapplication still creates a new pending row; this lookup does not expose or
replace prior history. Team ID identifies the requested team but grants no membership or access;
only an active Manager of that selected team may approve the new request.

## `POST /registration/counselor-requests/reapply`

For an existing inactive Counselor whose latest request is rejected, withdrawn, expired, or cancelled with reason `team_disbanded`, or whose active membership was ended by F02 disbandment as proven by retained membership/disband history. Accept normalized email, existing password, and a new active team's `teamId`. Verify the password, reject if any request remains pending, then create a new pending request for the same account. Do not create a second user. The account stays inactive with `team_id = NULL` until an active Manager of the requested team approves; approval assigns that team and reactivates the account. Return `202` with only the ID of the new request created for that Counselor and its pending state; do not return account identity or credentials.

```json
{ "requestId": "<uuid>", "status": "pending" }
```

## `POST /registration/counselor-requests/withdraw`

Accept email, password, and request ID. Verify that the credentials identify the Counselor who owns the pending request; transition it to withdrawn once. Leave the account inactive and `team_id = NULL`. Return `204`. This operation does not issue a session.

## `GET /team-membership-requests` — Manager queue (authenticated)

Require an authenticated, active Manager with a current team. Return only pending requests whose `requested_team_id` is that Manager's current team; requests for other teams are excluded without disclosing their existence. Do not accept a team ID from the caller to select or widen the queue.

Each item contains only the request identifier, Counselor name and email, submission and expiration timestamps, and pending status. Do not return organization identifiers, account identifiers, credentials, decision history, or data for another team.

```json
{
  "data": [
    {
      "requestId": "<uuid>",
      "fullName": "Example Counselor",
      "email": "counselor@example.test",
      "createdAt": "2026-12-01T10:00:00Z",
      "expiresAt": "2026-12-08T10:00:00Z",
      "status": "pending"
    }
  ]
}
```

## Manager decision endpoint (authenticated)

`POST /team-membership-requests/{requestId}/decision`

```json
{ "decision": "approve" }
```

`decision` is `approve` or `reject`. Require an authenticated active Manager whose current team is the requested team. A pending, unexpired request may transition once. Approval atomically sets the Counselor's team and active state and marks the request approved; rejection marks it rejected and leaves the account inactive/teamless. Return the request's terminal status without credential data. A Manager outside the requested team cannot view or change it.

## Expiry and errors

- An undecided request expires seven days after creation. Reads and decision attempts after `expires_at` must treat it as expired. Expiry leaves the account inactive/teamless.
- `400`: malformed input or invalid role.
- `401`: invalid credentials for withdrawal/reapplication or normal login denial.
- `404`: unknown/non-actionable request where disclosure should be avoided.
- `409`: duplicate email, active/pending request conflict, or terminal request race.
- `429`: rate limit exceeded, with `Retry-After`.
- `503`: unavailable organization or persistence failure; no partial state.

## F02 team-disbandment handoff

The F02 team lifecycle in [Feature 004](../../004-staff-identity/) owns the confirmed,
organization-scoped disbandment transaction. It deactivates each active Counselor on that team,
clears the account's `team_id`, and retains the account and membership/disband history. It also
triggers cancellation of pending requests for the team. Keep each request in the existing request table and set `status` to `cancelled`,
`cancellation_reason` to `team_disbanded`, and `decided_at` to the cancellation time. Set
`decided_by = NULL` because this is a system-triggered transition. Preserve request history and
leave the Counselor inactive and without a team. This is an internal cross-feature state
transition, not a public registration endpoint. It must participate in the same atomic
transaction as F02 disbandment; an approval/rejection race must have only one terminal winner. A
cancelled Counselor may use the existing credential-verified reapplication operation for an
active Team ID. This reapplication rule also covers a former active Counselor whose membership
was ended by F02; retained F02 history must establish that eligibility because current `team_id` is
null. The Counselor remains inactive/teamless until a Manager of the new team approves.

The current implementation/migration does not yet persist this terminal status/reason; the
additive migration path is recorded in [plan.md](../plan.md) as `0015_team_membership_request_cancellation.sql`, after Feature 006's planned `0014_lead_team_scope.sql`. F02 owns the trigger; this feature
owns the request state and reapplication semantics.

Exact response envelopes and whether to process expiry lazily or through a scheduled worker are implementation details. Regardless of mechanism, a request past its deadline cannot be approved.
