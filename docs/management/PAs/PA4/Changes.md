# Changes from PA3 — PA4

Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly (pending) | Edited by: Codex under user direction

## A. Role and architecture clarification

| PA3 baseline | PA4 change | Reason / decision | Updated location |
|---|---|---|---|
| The PA3 role baseline lists Manager and Counselor and excludes the legacy Administrator role. | Retain Administrator (`admin`) in the PA4 system alongside Manager (`manager`) and Counselor (`counselor`). Describe the Administrator as responsible for staff/team administration and audit-log access, consistent with the current implementation. | Le Duy Tai directed on 2026-11-27 that the Administrator role remain in the PA4 documentation. This is a PA4 scope/architecture clarification against the PA3 baseline; it must not be described as an abolition of the role. Reviewer confirmation is pending. | `B_Architecture/Architecture_Document.md`, Sections 1.1 and 2; check role descriptions in the remaining architecture sections for consistency. |

## B. Use Case Model and follow-up tasks (change note from Phan Le Thanh Nhan, 2026-11-27)

| PA3 baseline | PA4 change | Reason / decision | Updated location |
|---|---|---|---|
| Actors: Staff User, Counselor, Manager, AI email service, Guest. | Added ACT-05 Administrator (specializes Staff User). | Follows Section A. | `C_Use_Case_Model/Use_Case_Model.md`, Section 2 and diagrams 4.1, 4.2. |
| F01/UC-005 Edit Staff Account and F02/UC-001 Manage Counseling Teams have Manager as the primary actor (Vision FR-023, FR-024). | Primary actor changed to Administrator. | In the code, `POST/PATCH /api/users` and team writes require `admin`. Vision FR-023/FR-024 still name the Manager; the Vision owner (Le Duy Tai) must confirm or update them. | `Use_Case_Model.md`, Sections 3, 4.1, 4.2, 5, 8. |
| F01/UC-001 Public Self-Register (FR-018) marked as baseline. | Marked as not implemented. | The registration endpoint was removed; the auth integration test checks it is unavailable. | `Use_Case_Model.md`, Sections 3, 5, 8. |
| F06/UC-002 task cancel (`DELETE /api/tasks/:id`) was not specified. | Cancel is a soft status change limited to the caller's scope, blocked for `done`/`cancelled`/`closed` tasks, and audited. Task owner must be an active Counselor. | Fixes a scope gap found in review: any staff member could cancel any task in the organization. | `src/specs/007-pa4-follow-up-tasks/contracts/tasks-api.md`, `task.service.js`. |
