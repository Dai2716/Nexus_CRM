# PA5 Decision: Public Staff Registration and Initial Team Membership
Performed by: Le Duy Tai | Reviewed by: Pending | Edited by: Codex under Le Duy Tai's direction

**Decision ID**: DEC-13
**Date**: 2026-12-01
**Decision status**: Approved by task owner; Counselor addendum recorded below.
**Implementation status**: Feature 012 has been implemented. Backend Docker validation passed (13 unit tests; both integration runs passed, latest 74 passed/0 failed) using an isolated PostgreSQL container that was cleaned up. Frontend build passed in a separate validation run. See the [Feature 012 quickstart](../../../../src/specs/012-public-staff-registration/quickstart.md) for the validation history.
**BE task ID**: None assigned; no ID is inferred.

## Decision

1. Guests may register publicly and select either the Manager or Counselor role. A valid registration activates the account immediately.
2. A newly registered Manager receives a newly initialized team as part of registration.
3. A Guest registering as a Counselor must select an existing team and provide that team's valid join code. A valid registration activates the Counselor and associates the account with the selected team immediately.
4. Public registration cannot create Administrator accounts. The Administrator retains system-level staff and team administration.
5. Team join codes may be reused for multiple Counselors until an Administrator changes or disables them.

## Rationale

The policy follows F01/UC-001 and FR-018 while allowing a demo organization to start with a Manager and then add Counselors without a separate account-approval step. Initial team membership ensures that a public staff account has the team context required by CRM authorization.

## Traceability

- PA3 Vision: F01, FR-018; F01/UC-001 Register Account.
- PA4 Use Case Model: F01/UC-001 retained as baseline and marked not implemented in PA4.
- Spec Kit: [`012-public-staff-registration`](../../../../src/specs/012-public-staff-registration/spec.md).
- PA5 scope and owner: the supplied PA5 task distribution, whose source is stored outside this repository; no copy exists in this repo. G1 F01–F03 assignment (Le Duy Tai; Tran Ngoc Truc Ly reviews F01–F02).
- BE task ID: not assigned in the supplied distribution; none is inferred or fabricated. By task-owner direction, the missing requirements index does not block the PA5 scope/owner decision or this feature planning.

## Original implementation notes — historical

The Counselor join-code bullets below record the original DEC-13 implementation direction; apply the 2026-12-01 addendum above for the current Counselor flow.

- Manager account and initial team must be created atomically.
- Counselor account and team membership must be created atomically after validating the join code.
- Duplicate email, invalid role, invalid join code, and persistence failure must leave no partial account/team state.
- Preserve Admin's system-level staff/team permissions; public role selection must never be trusted as an Administrator grant.

## Counselor clarification addendum — 2026-12-01

This addendum records the approved PA5 clarification for Counselor registration. The original DEC-13 decision text above is retained unchanged as the historical decision record.

1. A Guest registering as a Counselor enters a Team ID and submits a request to join that team. The account is created inactive and remains pending approval; it cannot sign in or access the CRM.
2. An active Manager in the requested team may approve or reject the request. Approval assigns the team and activates the Counselor account; the Counselor then signs in manually. Rejection leaves the account inactive and without a team.
3. The Counselor may withdraw a pending request. An undecided request expires after seven days. Following rejection, withdrawal, or expiry, the Counselor may submit a new request using the existing account after credentials are verified.
4. This clarification supersedes only the Counselor-specific join-code requirement and immediate activation/team assignment in original DEC-13 items 1, 3, and 5. The original rules for public Manager/Counselor role selection, immediate Manager activation and team creation, and Administrator exclusion/system-level staff and team administration remain in force.
5. The PA5 task distribution remains the source of feature scope and owner. The missing requirements index is intentionally ignored for those purposes as directed by the task owner. No BE task code is assigned by this addendum.
