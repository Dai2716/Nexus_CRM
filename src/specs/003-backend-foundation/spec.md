# Feature Specification: Backend foundation

**Feature Branch**: `feat/backend-foundation`
**Created**: 2026-10-04
**Status**: Ready for implementation
**Input**: User authorizes BE-04 through BE-06 cumulatively, without push.

## User Scenarios & Testing

### User Story 1 - Run and diagnose the API (Priority: P1; BE-04)
An operator starts with validated config, distinguishes process liveness from DB readiness,
and shuts down HTTP/pool cleanly. Clients receive bounded inputs and safe errors/request IDs.
**Independent Test**: valid/invalid config, live/ready endpoints, broken DB, malformed/oversized body,
redacted request/error logs and signal shutdown.
**Acceptance Scenarios**:
1. Missing/unsafe required configuration fails without printing values.
2. DB failure returns unavailable readiness while liveness works; shutdown closes HTTP and pool.

### User Story 2 - Upgrade databases predictably (Priority: P2; BE-05)
An operator applies immutable versioned migrations to a fresh DB or deliberately baselines compatible
legacy data, repeats migration safely and recovers from failed migrations without partial changes.
**Independent Test**: clean/repeat migrations, failed SQL rollback, checksum mismatch,
legacy adoption compatibility and production seed rejection.
**Acceptance Scenarios**:
1. Repeated migration preserves existing rows and records a version only after commit.
2. Failed migration rolls back; edited applied migrations fail; incompatible legacy DB is not silently adopted.

### User Story 3 - Verify with isolated synthetic data (Priority: P3; BE-06)
Contributors run unit/integration checks against an explicitly dedicated test DB with fixtures and
HTTP/auth helpers, without replacing DB behavior with broad mocks.
**Independent Test**: guard rejects unsafe targets; harness runs twice with stable results and cleanup.
**Acceptance Scenarios**:
1. Guard requires test mode and explicit test DB identity before destructive fixture cleanup.
2. Synthetic fixture login uses real auth/password verification; health/error checks hit the real app.

### Edge Cases
Listen errors; slow/in-flight shutdown; readiness timeout; leaked query/contact/credentials;
concurrent migrations; partial legacy tables; altered migration; wrong test URL/database/server marker.

## Requirements

- **FR-001**: Validate config; bound HTTP bodies; safe request IDs/logs/errors (BE-04).
- **FR-002**: Separate live/ready; bounded DB readiness; graceful HTTP/pool lifecycle (BE-04).
- **FR-003**: Version/checksum migrations, serialized execution, transactional failure recovery (BE-05).
- **FR-004**: Preserve legacy data through explicit compatibility-checked adoption; dev/test seed separated from production (BE-05).
- **FR-005**: Guard isolated DB and synthetic fixtures; genuine HTTP/login helpers (BE-06).
- **FR-006**: Repeatable unit/integration scripts, cleanup and actual evidence (BE-06).

## Success Criteria
All six requirement groups have executed checks; migration replay preserves counts;
failure leaves no applied version/partial object; harness succeeds twice with no fixture residue.
No new CRM endpoint/use case or shared DB mutation. Live AI/full-stack acceptance is excluded.

## Assumptions
Existing schema is preserved as the initial migration snapshot, not new business scope.
Docker may provide missing local Node and a disposable PostgreSQL; nothing is deployed publicly.
BE-07+ auth/RBAC/business changes remain deferred. User instruction overrides one-task-per-turn
only for this authorized sequence; each task receives its own verification/log entry.
