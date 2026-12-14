# Data Model: Public Staff Registration and Team Initialization

## Existing entities

### Organization and team

- `organizations` is currently provisioned as a single organization. Registration resolves its ID on the server; clients do not submit `orgId`.
- `teams` stores active state and same-organization identity. Manager registration creates a team in the same transaction as the Manager account.
- Counselor registration references an existing active team through a separate membership request. The account itself has no team until approval.

### Staff account (`users`)

- Existing fields include `org_id`, nullable `team_id`, normalized-unique email, password hash, role, `is_active`, and identity timestamps.
- Public roles are `manager` and `counselor`; public registration cannot create `admin`.
- A Manager is created active with its new team's `team_id`.
- A pending/rejected/withdrawn/expired/disband-cancelled Counselor remains inactive with `team_id = NULL`. F02 also changes an active Counselor in a disbanded team to `is_active = false` and `team_id = NULL`, retaining the same account and membership history. No active Counselor may have a null team.
- Approval sets the requested `team_id` and `is_active = true` atomically. The Counselor remains inactive/teamless until an active Manager in the requested team approves.
- Reapplication after rejection, withdrawal, expiry, request cancellation for `team_disbanded`, or F02 deactivation of an existing member uses the existing account after credential verification. It creates a new request; it does not create a duplicate user. For a former active member, retained F02 membership/disband history must establish the former team and eligibility; current `team_id`, owner, or creator is not evidence because the team association has been cleared.

## Counselor team membership request

The additive migration `src/backend/src/db/migrations/0013_public_staff_registration.sql` creates `team_membership_requests`. It preserves request history and does not modify migrations `0001`–`0012`.

| Field | Purpose / rule |
|---|---|
| `id` | UUID request identity |
| `org_id` | Organization boundary |
| `user_id` | Inactive Counselor account |
| `requested_team_id` | Same-organization team requested by the Counselor |
| `status` | `pending`, `approved`, `rejected`, `withdrawn`, `expired`, or `cancelled` |
| `cancellation_reason` | Null except a disband cancellation, which records `team_disbanded` |
| `created_at` | Server timestamp when the request is submitted |
| `expires_at` | Seven days after submission |
| `decided_at` | Timestamp for the single terminal transition, including F02 disband cancellation |
| `decided_by` | Active Manager in the requested team for approve/reject; null for withdrawal/expiry and system-triggered F02 cancellation |

Keep request history so a terminal request remains auditable when the same account reapplies. Enforce at most one pending request per account. Team and account organization IDs must match. Approval, rejection, withdrawal, expiry, disband cancellation, and concurrent transitions must have one winner.

The implemented `0013_public_staff_registration.sql` currently constrains `status` to the original
registration outcomes; it does not yet persist `cancelled` or `cancellation_reason`. The approved
PA5 F02 handoff above is a target contract, not a claim that the current migration/schema already
supports it. The planned additive schema change must not edit applied migrations. Migration
`0015_team_membership_request_cancellation.sql` follows the F03 `0014_lead_team_scope.sql`; use
existing `decided_at` as the cancellation timestamp and keep
`decided_by = NULL` for system-triggered cancellation.

## Implemented schema constraint

Migration `0002_staff_identity.sql` originally defined `users_staff_team_required` as `role = 'admin' OR team_id IS NOT NULL`, which also applied to inactive users. Migration `0013_public_staff_registration.sql` replaces that CHECK to allow a Counselor with `is_active = false` and `team_id = NULL`, while continuing to require a team for Managers and active Counselors. It preserves `users_team_same_org`.

The request table carries the requested team until approval. The row-level CHECK permits any inactive Counselor to have a null team; it cannot enforce that every such account has a corresponding request because PostgreSQL CHECK constraints cannot validate another table. The registration services create and transition the account and request together transactionally. This is a data-model boundary to keep in mind for other account-creation paths.

## Transaction boundaries

- Manager registration: resolve organization, create team, create active Manager, commit all or none.
- Initial Counselor request: create inactive Counselor with null team and pending request with requested Team ID, commit all or none.
- Reapplication: lock the existing inactive Counselor and latest request state; verify supplied credentials; create one new pending request for the submitted Team ID, commit all or none. Reject reapplication while another request is pending.
- Approval: lock request, user, and team; verify request is pending/not expired and actor is an active Manager in that team; set user team and active state and mark request approved atomically.
- Rejection: perform the same authorization and pending checks; mark request rejected while leaving the user inactive and without a team.
- Withdrawal: verify the Counselor's credentials, lock the pending request, and mark it withdrawn; leave the account inactive and without a team.
- Expiry: transition a pending request after its seven-day deadline to expired; leave the account inactive and without a team. Expiry processing mechanism is an implementation detail; all request reads and decisions must treat elapsed requests as expired.
- F02 team disbandment: F02 deactivates each Counselor who was an active member and clears that user's `team_id` in its atomic lifecycle transaction, retaining the account and membership/disband history. Separately, it cancels each pending request for the disbanded team in the existing request table with status `cancelled`, reason `team_disbanded`, terminal time in `decided_at`, and `decided_by = NULL`. Both account and request states remain inactive/teamless. Feature 012 owns credential-verified request creation for an eligible former member and the approval transition; the new request must target an active team and the account remains inactive/teamless until its Manager approves. A concurrent request decision/disband has one terminal winner.

## Integrity constraints to preserve

- `users_email_normalized_unique` remains the global normalized-email uniqueness boundary.
- `users_team_same_org` prevents a non-null account team from crossing organizations.
- Existing users, sessions, refresh credentials, and applied migration bytes remain intact.
- Pending Counselor accounts cannot issue sessions because current login and authentication paths require `users.is_active`.
- `team_membership_requests_one_pending_per_user` enforces at most one pending request per account; composite foreign keys enforce same-organization account, requested team, and decision-maker references.
