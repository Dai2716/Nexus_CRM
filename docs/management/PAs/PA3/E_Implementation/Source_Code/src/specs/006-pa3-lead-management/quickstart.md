# Quickstart: PA3 Lead Management Design Review

This feature contains design artifacts only. There is no implementation quickstart or test result claimed.

## Review sequence

1. Review [spec.md](spec.md) and confirm the eight use cases and manual Lead-intake scope.
2. Resolve all open items in [attention.md](attention.md).
3. Review [research.md](research.md), [data-model.md](data-model.md), and [contracts/lead-api.md](contracts/lead-api.md) against approved decisions/current migrations.
4. Reconcile PA3 Part C inventory/diagram/FR crosswalk, Part D specifications, and prototype/screenshot evidence.
5. Only after requirements and an authorized implementation task exist, add migration/API/UI work and isolated verification steps.

## Current source locations reviewed

- `src/backend/src/db/schema.sql` and `src/backend/src/db/migrations/`
- `src/backend/src/modules/crm/crm.routes.js`
- `src/backend/src/utils/crud.js` and `src/backend/src/utils/scope.js`
- `src/backend/src/middleware/audit.js`
- `src/frontend/src/pages/Pipeline.jsx`
- `src/specs/003-backend-foundation/` and `src/specs/004-staff-identity/`

No implementation commands are provided because policy choices remain unresolved and implementation was not requested.
