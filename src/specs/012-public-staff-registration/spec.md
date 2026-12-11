# Feature Specification: Public Staff Registration and Team Initialization

**Feature Branch**: `012-public-staff-registration`
**Created**: 2026-12-01
**Status**: Implemented; backend unit/integration validation and frontend build passed. See [quickstart.md](quickstart.md). This status does not assert owner acceptance.
**Input**: PA5 G0 decisions by Le Duy Tai: public registration allows the registrant to choose Manager or Counselor. A Manager activates immediately and receives a team; a Counselor submits a Team ID request and remains inactive until a team Manager approves it.
**Traceability**: F01/UC-001 Register Account; FR-018 in the PA3 Vision and PA4 Use Case Model. PA5 decision DEC-13 (registration and initial team membership).

## Clarifications

### Session 2026-12-01

- Q: Counselor đăng ký bằng Team ID và gửi yêu cầu tham gia team thì tài khoản nên được tạo/kích hoạt khi nào? → A: Tạo tài khoản ở trạng thái chờ duyệt, chưa kích hoạt; Manager chấp thuận thì kích hoạt và gắn vào team. Nếu bị từ chối, tài khoản vẫn không hoạt động.
- Q: Trong lúc chờ Manager duyệt, Counselor được phép làm gì? → A: Không thể đăng nhập hoặc truy cập CRM; sau khi gửi yêu cầu, chỉ thấy thông báo đang chờ duyệt.
- Q: Ai được quyền chấp thuận hoặc từ chối yêu cầu tham gia team? → A: Bất kỳ Manager đang hoạt động nào trong team được chọn.
- Q: Counselor có thể rút yêu cầu đang chờ không, và yêu cầu có tự hết hạn không? → A: Counselor có thể rút yêu cầu; yêu cầu tự hết hạn sau 7 ngày nếu chưa được xử lý.
- Q: Khi Manager chấp thuận yêu cầu, Counselor nên được đăng nhập tự động hay chuyển sang trang đăng nhập? → A: Kích hoạt tài khoản rồi để Counselor tự đăng nhập.
- Q: Sau khi yêu cầu bị từ chối, Counselor rút yêu cầu hoặc yêu cầu hết hạn, email đó có thể gửi yêu cầu mới không? → A: Có. Counselor dùng lại tài khoản hiện có sau khi xác minh thông tin đăng nhập để gửi yêu cầu mới.
- PA5 clarification supersedes DEC-13 only for Counselor team membership and activation timing: Counselor submits a Team ID request and waits for team Manager review. DEC-13 continues to govern public role selection, immediate Manager activation/team initialization, and Administrator exclusion. DEC-13's Counselor join-code/immediate-activation behavior is no longer applicable to this feature.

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

### User Story 3 — Protect role and team administration (Priority: P1)

As an Administrator, I want to manage staff and teams at the system level so public registration does not grant system-administration authority.

**Why this priority**: Public registration is limited to operational roles; organization-wide administration remains controlled.

**Independent Test**: Register each public role, then verify neither can create an Administrator account or change another user's role/team through public registration; verify an Administrator can manage staff and teams.

**Acceptance Scenarios**:

1. **Given** a Guest registering publicly, **When** they choose a role, **Then** only Manager and Counselor are available.
2. **Given** a Manager or Counselor account, **When** it attempts a system-level staff/team administration action, **Then** the action is denied unless separately authorized by the Administrator policy.
3. **Given** an Administrator, **When** they manage organization staff or teams, **Then** those system-level actions remain available.

### Edge Cases

- Name, email, password, role, or Team ID is missing or invalid; no account or pending request is partially created.
- Two Manager registrations with the same email race; at most one account and one team are committed.
- Two Counselor requests concurrently use the same normalized email; at most one pending account/request is created.
- A Manager approves, rejects, or an expiry/withdrawal races on the same request; at most one terminal transition is committed.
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
- **FR-009**: The Administrator MUST retain system-level authority to manage staff and teams; public registration MUST NOT grant that authority.
- **FR-010**: A Manager MUST be assigned to exactly one team at registration. A pending Counselor account MUST be associated with exactly one requested team and MUST remain inactive until approval.
- **FR-011**: Only an active Manager belonging to the requested team MAY approve or reject a pending Counselor request for that team.
- **FR-012**: The system MUST deny sign-in and all CRM access to a Counselor while their request is pending, rejected, withdrawn, or expired.
- **FR-013**: The system MUST allow a Counselor to withdraw their pending team request; withdrawal leaves the account inactive.
- **FR-014**: The system MUST expire an undecided Counselor team request after 7 days; expiry leaves the account inactive.
- **FR-015**: Approval MUST activate the Counselor account and require the Counselor to sign in manually; it MUST NOT create an authenticated session in the Manager's browser.
- **FR-016**: The system MUST allow only one terminal outcome (approved, rejected, withdrawn, or expired) for a Counselor request, including concurrent attempts.

### Key Entities

- **Staff account**: A Manager or Counselor identity with normalized email, credential, active state, and one team membership.
- **Team**: The Manager's initial team or an existing team identified in a Counselor's membership request.
- **Team membership request**: A pending approval request associated with an inactive Counselor account and one Team ID; it ends as approved, rejected, withdrawn, or expired.
- **Administrator**: The organization-level staff role permitted to manage staff and teams; unavailable through public registration.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A valid Manager registration results in exactly one active Manager and exactly one associated team, with no partial state after a forced persistence failure.
- **SC-002**: A valid Counselor registration results in exactly one inactive account and one pending request associated with the submitted Team ID.
- **SC-003**: Pending, rejected, withdrawn, or expired Counselor accounts cannot create an authenticated session or access CRM resources.
- **SC-004**: Public registration never creates an Administrator or allows a registrant to override the selected role or team association.
- **SC-005**: Approval by an active Manager in the requested team activates the Counselor; a Manager outside that team cannot change the request.
- **SC-006**: Approval, rejection, withdrawal, expiry, and concurrent resolution leave exactly one final request state.
- **SC-007**: A newly registered Manager can authenticate immediately; an approved Counselor can authenticate after signing in manually.

## Assumptions

- Email addresses are normalized before duplicate detection.
- Manager registration generates an initial team name from the Manager's name; an Administrator may rename the team later.
- Public role self-selection is a deliberate PA5 decision based on FR-018, despite the previous no-public-signup product constraint.
- Counselor Team ID submission creates an inactive pending account; this PA5 clarification supersedes DEC-13's earlier immediate Counselor activation and join-code flow for this feature.
- This feature covers registration and initial team membership. Team data isolation and customer-record authorization are specified separately.

## Out of Scope

- Public Administrator registration.
- Password recovery and multi-factor authentication.
- Join-code-based Counselor registration.
- Cross-organization registration or team membership.
- Customer-record access rules after registration; these remain governed by the approved CRM authorization policy.
