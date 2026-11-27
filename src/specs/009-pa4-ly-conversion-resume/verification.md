# Verification: F07 Lead-to-Student Conversion
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

Date: 2026-11-27. Test data: synthetic. API tests use a separate local PostgreSQL
database with the `nexus-crm:isolated-test:v1` marker and real authentication.

## API and database integration
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

Command, executed from `src/backend` with `NODE_ENV=test`, matching
`DATABASE_URL`/`TEST_DATABASE_URL` pointing to the isolated database, and a
synthetic test JWT secret:

```text
node --test --test-concurrency=1 tests/integration/lead-conversion.test.js tests/integration/lead-management.test.js
```

| Check | Result |
|---|---|
| Optional Guardian, saved Student reference, version, and unchanged Lead stage | PASS |
| Normalized Guardian phone/email and reuse across separate Students | PASS |
| Invalid input, ineligible stage, role, ownership, and organization boundaries | PASS |
| Concurrent conversion creates one Student and one conversion audit | PASS |
| Audit failure rolls back Student, Guardian, and Lead changes | PASS |
| Converted Student is accepted by the existing class-enrollment API | PASS |
| Existing UC-LM-01-08 integration journey | PASS |

Total: 7 tests passed, 0 failed, 0 skipped. This is a targeted integration run,
not a claim that the entire backend suite has been executed.

## Frontend and browser
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

| Check | Result |
|---|---|
| `node node_modules/vite/bin/vite.js build` from `src/frontend` | PASS; Vite 5.4.21, 98 modules transformed |
| Cancel before conversion leaves the conversion form available | PASS |
| Conversion enters class selection and updates the parent action immediately | PASS |
| Close and reopen after conversion resumes class selection without reload | PASS |
| Cancel class selection and reopen resumes class selection without reload | PASS |
| Conversion preserves Consulting until registration | PASS |
| Subsequent Consulting-to-Trial update uses refreshed Lead state successfully | PASS |

Browser checks used the local application at `http://localhost:5173` and a
synthetic Counselor account.

## Coverage limits
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

The post-conversion Lead-refresh failure path has not been fault-injected in the
browser. Full UI registration, registration cancellation, the complete backend
suite, and deployment testing are not covered by this verification record.
