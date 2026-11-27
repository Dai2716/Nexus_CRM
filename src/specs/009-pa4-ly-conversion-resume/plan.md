# Implementation Plan: F07 Lead-to-Student Conversion
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

## Technology and architecture
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

| Layer | Implementation | Responsibility |
|---|---|---|
| Frontend | React, Vite, Axios; `src/frontend/src/pages/pages.jsx` | Lead details, conversion dialog, optional Guardian fields, class-selection continuation. |
| API | Express and Zod; `src/backend/src/modules/crm/crm.routes.js` | Authenticate/authorize requests, validate conversion payloads, apply Lead scope and lifecycle checks. |
| Normalization | `src/backend/src/modules/crm/lead-normalization.js` | Normalize phone and email input. |
| Persistence | PostgreSQL and `pg`; `src/backend/src/db/pool.js` | Connection pooling, row/advisory locks, transaction commit/rollback. |
| Audit | `src/backend/src/middleware/audit.js` | Persist the conversion audit inside the business transaction. |

## Conversion processing
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

1. Validate the Student and optional Guardian objects and normalize contacts.
2. Start a transaction and lock the accessible, unarchived Lead with `FOR UPDATE`.
3. Require Consulting/Trial and an empty `converted_student_id`.
4. Insert an active Student using the Lead's organization and owner.
5. When a Guardian name is supplied, reuse an organization Guardian by normalized
   phone or create one; insert the primary association. Phone-based reuse uses a
   transaction advisory lock. Existing Guardian fields are not overwritten.
6. Save the Student reference and conversion timestamp, increment Lead version,
   write the `convert` audit, and commit. Preserve the Lead stage.

## Frontend state and enrollment interface
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

`LeadRegistrationDialog` starts at the Student form when the Lead has no saved
Student; otherwise it starts at class selection. Successful conversion calls
`onConverted(studentId)` to synchronize LeadDetail immediately. A background Lead
read obtains the authoritative version and authorized actions without unmounting
the dialog. If that read fails, the saved Student reference remains available and
the page displays a refresh error.

Class selection uses the existing class-intake endpoint and the Lead's recorded
course interests. Registration receives only the class-intake ID; its backend
obtains the Student from the Lead's saved reference. Conversion and registration
remain separate operations.

## Validation strategy
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

- Use the real HTTP application, authentication fixtures, migrations, and a
  marked, isolated local test database.
- Run `tests/integration/lead-conversion.test.js` for optional Guardian behavior,
  Guardian reuse, input/access checks, concurrency, rollback, and enrollment handoff.
- Run the existing `tests/integration/lead-management.test.js` for compatibility.
- Exercise pre-conversion Cancel and post-conversion Close/Cancel followed by
  reopening in the running browser.
- Compile the frontend with `node node_modules/vite/bin/vite.js build` from
  `src/frontend`. See [verification.md](verification.md) for actual results.
