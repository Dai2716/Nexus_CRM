# Edu CRM Constitution

## Core Principles

### I. Approved scope and traceability
Every feature MUST trace to a BE task, approved DEC rule and use case in the backend contract
and requirements. Preserve existing data; resolve missing business choices before implementing
the affected behavior. Planned endpoints MUST be distinguished from implemented endpoints.

### II. Authorization and data boundaries
Private actions MUST verify current active identity, role/action permission and parent scope.
Apply the same boundary to reads, mutations, counts, reports, imports and AI context. Default
deny; client input MUST NOT override trusted identity, protected fields or computed values.

### III. Transactional invariants
Enrollment, capacity, conversion and retry behavior MUST remain correct under concurrency.
Use DB constraints and transactions; success audit MUST reflect committed mutations.
Import preview MUST create no leads; commit MUST be all-or-nothing and replay-safe.

### IV. Evidence-based verification
Run checks appropriate to each change and record exact commands with PASS/FAIL/NOT RUN.
Use isolated synthetic data; never mutate real/shared data for tests. Backend, full-stack and
live AI acceptance MUST be recorded separately; mocks and unexecuted tests prove neither.

### V. Existing stack and minimal change
Retain JavaScript ESM, Express, pg/PostgreSQL and the existing backend layout unless explicitly
approved otherwise. Use validation/allowlists and parameterized queries. Keep secrets/PII out
of code, responses and logs. Add complexity only when required by the current task.

## Product Constraints

One education organization; preserve internal org_id boundaries. No public signup, student/
guardian login, new tenant management, payment, LMS, auto-email, AI win probability or external
calendar/mail integration. Timezone: Asia/Ho_Chi_Minh. AI drafts are edited/copied and sent
manually; disabled/mock/live states remain explicit. Approved details: DEC-01–12 in
[the bundled backend requirements](../../../docs/backend/REQUIREMENTS.md).

## Development Workflow

Feature spec -> clarification if needed -> plan -> tasks -> consistency review -> implementation.
Keep Spec Kit under src/ with this single active constitution. Preserve BE-00–58 IDs and exact
dependencies. Complete one BE task per turn, verify, update the [backend worklog](../../../BACKEND_WORKLOG.md), then stop.
Work on <type>/<kebab-case-name>; preserve teammate changes. Push only when requested,
verify the destination, never push/merge main automatically. Existing user authorization applies.

## Governance

User instructions and the backend contract govern this constitution; it introduces no additional
approval gate for routine technical work. Changes to business rules require recorded decisions.
Review compliance before implementation and after design; document deviations with rationale.
Amend with semantic versioning: major for incompatible principles, minor for additions,
patch for wording corrections. Keep decisions and historical worklog entries traceable.

**Version**: 1.0.0 | **Ratified**: 2026-10-04 | **Last Amended**: 2026-10-04
