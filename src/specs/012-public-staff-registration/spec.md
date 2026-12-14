# Feature Specification: Public Staff Registration and Team Initialization

**Feature Branch**: `012-public-staff-registration`
**Created**: 2026-12-01
**Status**: Public registration and the request outcomes in the completed task list are implemented; the F02 disband-cancellation contract is clarified but not implemented. Backend unit/integration validation and frontend build evidence for the completed scope is in [quickstart.md](quickstart.md). This status does not assert owner acceptance.
**Input**: PA5 G0 decisions by Le Duy Tai: public registration allows the registrant to choose Manager or Counselor. A Manager activates immediately and receives a team; a Counselor submits a Team ID request and remains inactive until a team Manager approves it.
**Traceability**: F01/UC-001 Register Account; FR-018 in the PA3 Vision and PA4 Use Case Model; PA5 decision DEC-13 and its Counselor addendum. Team creation/administration and disbandment are specified by [Feature 004 F02](../004-staff-identity/); Lead team association/scope is specified by [Feature 006 F03](../006-pa3-lead-management/).

## Clarifications

### Session 2026-12-01

- Q: Counselor đăng ký bằng Team ID và gửi yêu cầu tham gia team thì tài khoản nên được tạo/kích hoạt khi nào? → A: Tạo tài khoản ở trạng thái chờ duyệt, chưa kích hoạt; Manager chấp thuận thì kích hoạt và gắn vào team. Nếu bị từ chối, tài khoản vẫn không hoạt động.
- Q: Trong lúc chờ Manager duyệt, Counselor được phép làm gì? → A: Không thể đăng nhập hoặc truy cập CRM; sau khi gửi yêu cầu, chỉ thấy thông báo đang chờ duyệt.
- Q: Ai được quyền chấp thuận hoặc từ chối yêu cầu tham gia team? → A: Bất kỳ Manager đang hoạt động nào trong team được chọn.
- Q: Counselor có thể rút yêu cầu đang chờ không, và yêu cầu có tự hết hạn không? → A: Counselor có thể rút yêu cầu; yêu cầu tự hết hạn sau 7 ngày nếu chưa được xử lý.
- Q: Khi Manager chấp thuận yêu cầu, Counselor nên được đăng nhập tự động hay chuyển sang trang đăng nhập? → A: Kích hoạt tài khoản rồi để Counselor tự đăng nhập.
- Q: Sau khi yêu cầu bị từ chối, Counselor rút yêu cầu hoặc yêu cầu hết hạn, email đó có thể gửi yêu cầu mới không? → A: Có. Counselor dùng lại tài khoản hiện có sau khi xác minh thông tin đăng nhập để gửi yêu cầu mới.
- PA5 clarification supersedes DEC-13 only for Counselor team membership and activation timing: Counselor submits a Team ID request and waits for a Manager in that team to review it. DEC-13 continues to govern public role selection, immediate Manager activation/team initialization, and Administrator exclusion. DEC-13's Counselor join-code/immediate-activation behavior is no longer applicable to this feature.

### Session 2026-12-12

- Q: Khi Admin giải thể team có request tham gia team đang pending, hệ thống nên xử lý các request đó thế nào? → A: F02 giải thể team kích hoạt việc hủy request; Feature 012 sở hữu trạng thái terminal `cancelled`, lý do `team_disbanded`, invariant tài khoản Counselor vẫn inactive/teamless, và quy tắc credential-verified reapplication đến team active. Hai thao tác cạnh tranh chỉ được có một terminal outcome. Chi tiết team disbandment thuộc [Feature 004 F02](../004-staff-identity/).
- Q: Khi F02 giải thể team đang có Counselor active, tài khoản nên ở trạng thái nào và có thể vào team khác ra sao? → A: F02 đặt `is_active = false` và `team_id = NULL`, giữ nguyên tài khoản/lịch sử. Counselor xác minh thông tin đăng nhập để gửi request mới tới team active; tài khoản vẫn inactive/teamless cho đến khi Manager của team đích duyệt. Manager của team đã giải thể vẫn active, chỉ xem lịch sử/snapshot.

## User Scenarios & Testing

### User Story 1 — Register as a Manager and initialize a team (Priority: P1)

As a Guest, I want to register as a Manager and start a team so the CRM can begin with an active admissions team.

**Why this priority**: A Manager is the entry point for creating a team and approving Counselor membership requests.

**Independent Test**: Register a new Manager and verify the active account and its team are created together; verify the Manager can sign in and review pending requests for that team.

**Acceptance Scenarios**:

1. **Given** valid registration details and the Manager role, **When** the Guest submits registration, **Then** one active Manager account and one team associated with that Manager are created atomically.
2. **Given** registration succeeds, **When** the new Manager signs in, **Then** the account is active and can access system-authorized Manager functions for the newly created team.
3. **Given** registration persistence fails, **When** the operation completes, **Then** neither the Manager account nor the team is created.
4. **Given** an email already used by an account in the organization, **When** the Guest submits registration, **Then** registration is rejected without creating an account or team.

### User Story 2 — Request to join a team as a Counselor (Priority: P1)

As a Guest, I want to submit my details and a Team ID so the Manager of that team can review my request to join.

**Why this priority**: A team Manager must authorize Counselor membership before the account can access CRM data.

**Independent Test**: Submit a Counselor request with a valid Team ID, verify it remains pending and inaccessible, then approve it as a Manager in that team and verify activation and team membership.

**Acceptance Scenarios**:

1. **Given** a valid Team ID and valid Counselor details, **When** the Guest submits a request, **Then** an inactive Counselor account and a pending request associated with that team are created, and the page confirms the pending status.
2. **Given** a pending Counselor request, **When** the Counselor attempts to sign in or access a CRM route, **Then** access is denied and no CRM data is returned.
3. **Given** a pending request for Team A, **When** an active Manager in Team A approves it, **Then** the Counselor account is activated, remains associated with Team A, and the Counselor must sign in manually.
4. **Given** a pending request for Team A, **When** an active Manager outside Team A attempts to approve or reject it, **Then** the request is not disclosed or changed.
5. **Given** a pending request, **When** an active Manager in its team rejects it, **Then** the account remains inactive and the request is recorded as rejected.
6. **Given** a pending request, **When** the Counselor withdraws it, **Then** it is recorded as withdrawn and the account remains inactive.
7. **Given** a pending request that has remained undecided for 7 days, **When** expiry is processed, **Then** the request is marked expired and the account remains inactive.
8. **Given** registration persistence fails, **When** the operation completes, **Then** no partial account or pending request is committed.
9. **Given** F02 disbands a team with an active Counselor, **When** the Counselor's membership is ended, **Then** the same account is retained with `is_active = false` and `team_id = NULL`; the Counselor can credential-verify and request an active team, stays inactive/teamless while pending, and becomes active/member only after that team's Manager approves.

### User Story 3 — Protect role and team administration (Priority: P1)

As an Administrator, I want to manage staff and teams at the system level so public registration does not grant system-administration authority.

**Why this priority**: Public registration is limited to operational roles; organization-wide administration remains controlled.

**Independent Test**: Register each public role and verify registration cannot create an Administrator account or change another user's role/team. General Administrator team-management behavior remains in [Feature 004 F02](../004-staff-identity/).

**Acceptance Scenarios**:

1. **Given** a Guest registering publicly, **When** they choose a role, **Then** only Manager and Counselor are available.
2. **Given** a Manager or Counselor account, **When** it attempts a system-level staff/team administration action, **Then** the action is denied unless separately authorized by the Administrator policy.
3. **Given** an Administrator, **When** team administration is needed, **Then** the separate F02/Feature 004 team-management contract governs those actions; public registration adds no team CRUD behavior.

### Edge Cases

- Name, email, password, role, or Team ID is missing or invalid; no account or pending request is partially created.
- Two Manager registrations with the same email race; at most one account and one team are committed.
- Two Counselor requests concurrently use the same normalized email; at most one pending account/request is created.
- A Manager decision, withdrawal, expiry, or F02 team-disband cancellation races on the same request; at most one terminal transition is committed, and a cancelled request cannot activate or attach its Counselor.
- A public request attempts to choose Administrator or override trusted role/team fields in the request body.
- A Manager's team is created but the response is lost; retry must not create a duplicate account/team.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST allow a Guest to register publicly as either Manager or Counselor.
- **FR-002**: The system MUST activate a successfully registered Manager immediately; a Counselor account remains inactive until an authorized Manager approves its team request.
- **FR-003**: The system MUST create a new team for a newly registered Manager and associate the Manager with that team as part of the same successful registration.
- **FR-004**: The system MUST require a valid Team ID when a Guest submits Counselor registration and MUST create a pending membership request for that team.
- **FR-005**: The system MUST reject public selection or creation of the Administrator role.
- **FR-006**: The system MUST validate required identity and credential fields and reject duplicate normalized email addresses without partial writes.
- **FR-007**: The system MUST create Manager account/team state atomically and Counselor account/request state atomically.
- **FR-008**: The system MUST deny registration when the selected role's required team setup cannot be completed.
- **FR-009**: Public registration MUST NOT grant system-level staff/team administration authority. Administrator team-management permissions are governed by F02/Feature 004.
- **FR-010**: A Manager MUST be assigned to exactly one team at registration. A pending Counselor account MUST be associated with exactly one requested team and MUST remain inactive until approval.
- **FR-011**: Only an active Manager belonging to the requested team MAY approve or reject a pending Counselor request for that team.
- **FR-012**: The system MUST deny sign-in and all CRM access to a Counselor while their request is pending, rejected, withdrawn, expired, or cancelled because the requested team was disbanded, and to a former active Counselor while F02 has deactivated them pending approval into a new team.
- **FR-013**: The system MUST allow a Counselor to withdraw their pending team request; withdrawal leaves the account inactive.
- **FR-014**: The system MUST expire an undecided Counselor team request after 7 days; expiry leaves the account inactive.
- **FR-015**: Approval MUST activate the Counselor account and require the Counselor to sign in manually; it MUST NOT create an authenticated session in the Manager's browser.
- **FR-016**: The system MUST allow only one terminal outcome (approved, rejected, withdrawn, expired, or cancelled because the requested team was disbanded) for a Counselor request, including concurrent attempts.
- **FR-017**: When F02 disbands the requested team, the pending request MUST remain in the existing request history and become `cancelled` with reason `team_disbanded`; its terminal time MUST be recorded and `decided_by` MUST remain null for this system-triggered transition. The account remains inactive and teamless. F02 owns triggering this transition within its atomic disbandment operation. This feature owns the request status/reason contract and MUST allow the Counselor to submit a new credential-verified request for an active team using the existing account.
- **FR-018 (PA5 F02 member handoff)**: When F02 disbands a team, each Counselor who was an active member MUST retain the same account and history but become `is_active = false` with `team_id = NULL`. The Counselor MUST be able to verify their existing credentials and submit a new request for an active Team ID using that account. The account MUST remain inactive/teamless until an active Manager of the requested team approves; approval then assigns the requested team and activates the account. F02 MUST retain enough membership/disband history to establish the former team without inferring from current owner/creator data. This feature owns request creation, status, and approval; Feature 004 owns the disband trigger and atomic membership deactivation.

### Key Entities

- **Staff account**: A Manager or Counselor identity with normalized email, credential, active state, and one team membership.
- **Team reference**: The initial team created with a Manager registration or the active team identified by Team ID in a Counselor request. Team administration and lifecycle are owned by F02/Feature 004.
- **Team membership request**: A request associated with an inactive Counselor account and one Team ID; it ends as approved, rejected, withdrawn, expired, or cancelled with reason `team_disbanded`. Feature 012 owns its state transitions and reapplication contract; F02 owns cancellation as part of team disbandment.
- **Disbanded Counselor account**: The retained existing Counselor account after F02 sets it inactive and clears its team. The retained F02 membership/disband history proves eligibility to request another active team; a new request remains pending until an in-scope Manager approves it.
- **Administrator**: The organization-level staff role permitted to manage staff and teams; unavailable through public registration.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A valid Manager registration results in exactly one active Manager and exactly one associated team, with no partial state after a forced persistence failure.
- **SC-002**: A valid Counselor registration results in exactly one inactive account and one pending request associated with the submitted Team ID.
- **SC-003**: Pending, rejected, withdrawn, expired, disband-cancelled, or F02-deactivated Counselor accounts cannot create an authenticated session or access CRM resources before approval into an active team.
- **SC-004**: Public registration never creates an Administrator or allows a registrant to override the selected role or team association.
- **SC-005**: Approval by an active Manager in the requested team activates the Counselor; a Manager outside that team cannot change the request.
- **SC-006**: Approval, rejection, withdrawal, expiry, F02 disband cancellation, and concurrent resolution leave exactly one final request state; disband-cancelled requests retain reason `team_disbanded`.
- **SC-007**: A newly registered Manager can authenticate immediately; an approved Counselor can authenticate after signing in manually.
- **SC-008 (PA5 F02 member handoff)**: Every Counselor deactivated by F02 remains inactive/teamless and denied CRM access until a credential-verified request to an active team is approved by a Manager in that team; approval reactivates the existing account without creating a duplicate user.

## Assumptions

- Email addresses are normalized before duplicate detection.
- Manager registration generates an initial team name from the Manager's name; an Administrator may rename the team later.
- Public role self-selection is a deliberate PA5 decision based on FR-018, despite the previous no-public-signup product constraint.
- Counselor Team ID submission creates an inactive pending account; this PA5 clarification supersedes DEC-13's earlier immediate Counselor activation and join-code flow for this feature.
- This feature covers public registration and Counselor membership-request lifecycle, including the request-state handoff when F02 disbands a team. F02 team administration, team lifecycle, and workload snapshots are owned by Feature 004; Lead team association and Lead scope are owned by Feature 006 F03. Team data isolation and customer-record authorization remain specified separately.

## Out of Scope

- Public Administrator registration.
- Password recovery and multi-factor authentication.
- Join-code-based Counselor registration.
- Cross-organization registration or team membership.
- Team CRUD, team disbandment effects, workload snapshots, and Lead `team_id`/authorization rules; see the linked F02 and F03 specs. Customer-record access rules after registration remain governed by the approved CRM authorization policy.
