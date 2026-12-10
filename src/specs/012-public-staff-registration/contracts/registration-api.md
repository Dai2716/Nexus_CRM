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

## `POST /registration/counselor-requests/reapply`

For an existing inactive Counselor whose latest request is rejected, withdrawn, or expired. Accept normalized email, existing password, and a new `teamId`. Verify the password, reject if any request remains pending, then create a new pending request for the same account. Do not create a second user. Return `202` with only the ID of the new request created for that Counselor and its pending state; do not return account identity or credentials.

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

Exact response envelopes and whether to process expiry lazily or through a scheduled worker are implementation details. Regardless of mechanism, a request past its deadline cannot be approved.
