# Feature Specification: Backend API contract

**Feature Branch**: `docs/backend-baseline`
**Created**: 2026-10-04
**Status**: Ready for review
**Input**: BE-03 after accepted BE-01/02; document API conventions and backend organization.

## User Scenarios & Testing

### User Story 1 - Understand client behavior (Priority: P1)
Frontend contributors need request/response, authentication and error rules.
**Why this priority**: prevents integration by guesswork.
**Independent Test**: read success/error examples and infer client handling.
**Acceptance Scenarios**:
1. Given list input, when reading the contract, then pagination/filter/sort rules are explicit.
2. Given invalid identity, forbidden action, inaccessible resource or conflict, then outcomes differ.

### User Story 2 - Identify implementation gaps (Priority: P2)
Contributors distinguish existing source endpoints from planned behavior and client changes.
**Why this priority**: prevents false implementation claims.
**Independent Test**: compare resource rows against baseline/source.
**Acceptance Scenarios**:
1. Given stage/enrollment work, then current conversion and enrollment pipeline differ visibly from the target.
2. Given a resource, then schema summary, implementation task and frontend dependency are traceable.

### User Story 3 - Place logic and measure targets (Priority: P3)
Backend contributors need consistent ownership of validation, business rules, SQL and transactions.
**Why this priority**: preserves the stack and makes performance claims measurable.
**Independent Test**: review responsibility boundaries and approved benchmark conditions.
**Acceptance Scenarios**:
1. Given a scoped mutation, then transaction, scope and audit responsibilities are defined.
2. Given NFR, then approved numbers and conditions are distinct from measured results.

### Edge Cases
Bad UUID/date/page; unknown/protected fields; cross-team record; last-seat race; zero denominator;
cookie-origin protection; planned route with no runtime evidence.

## Requirements

### Functional Requirements
- **FR-001**: Define URL/version, naming, UUID/date/validation and success examples.
- **FR-002**: Define pagination, filter/sort allowlists and deterministic ordering.
- **FR-003**: Define auth lifecycle, cookie protection and error/status examples.
- **FR-004**: Map resource/schema/route status to backend tasks and client dependencies.
- **FR-005**: Define routes/service/DB responsibilities using existing structure.
- **FR-006**: Record approved numerical NFR and conditions without fabricated results.

### Key Entities
Contract convention; resource operation/schema; source status; benchmark target/evidence.

## Success Criteria

### Measurable Outcomes
- **SC-001**: All six requirement areas map to contract sections and tasks.
- **SC-002**: Success and 401/403/404/409 examples parse and follow stated conventions.
- **SC-003**: Every resource group states source/planned status and implementation task.
- **SC-004**: Zero endpoint/database/frontend changes occur during BE-03.

## Assumptions
BE-01 rules govern business behavior; contact exceptions/data migration remain task-specific.
This is documentation, not runtime acceptance. User approved numerical NFR in this turn.
