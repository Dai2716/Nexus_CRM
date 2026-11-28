# Tasks: F07 Lead-to-Student Conversion
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

## Specification and design
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

- [x] T001 Specify actors, eligibility, optional Guardian behavior, data validation,
  transactional guarantees, and the class-enrollment interface in `spec.md`.
- [x] T002 Document API, persistence, frontend state, and validation responsibilities
  in `plan.md`.

## Implementation
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

- [x] T003 Provide scoped conversion through `POST /api/leads/:id/convert` with
  Student persistence, optional Guardian linking, concurrency checks, and audit.
- [x] T004 Synchronize LeadDetail and LeadRegistrationDialog after conversion and
  support class-selection continuation after closing and reopening the dialog.

## Verification
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

- [x] T005 Add six HTTP/database integration tests in
  `src/backend/tests/integration/lead-conversion.test.js`.
- [x] T006 Run conversion tests with the existing Lead Management integration test
  on an isolated test database; record the seven passing test results.
- [x] T007 Verify dialog continuation in the browser and compile the frontend.
- [x] T008 Record executed checks and remaining test coverage in `verification.md`.

Peer review completed by Le Duy Tai. The F07/UC-001 specification was approved on 2026-11-28.
