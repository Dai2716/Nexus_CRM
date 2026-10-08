# Backend baseline — BE-00

Inspected on 2026-10-04. Source baseline: commit `1befc79`; working branch: `docs/backend-baseline`. This is a source inventory, not proof that CRM workflows pass. No application code, database, dependencies, or environment configuration was changed.

## Stack and structure

- Backend: `src/backend/`, JavaScript ES modules (`type: module`), Node.js and Express. No Node version pin or package `engines` declaration exists.
- npm lockfile v3 matches package dependency declarations. Locked direct versions: Express 4.22.3, pg 8.23.1, Zod 3.25.76, bcryptjs 2.4.3, jsonwebtoken 9.0.3, dotenv 16.6.1, cookie-parser 1.4.7, cors 2.8.6, helmet 7.2.0, morgan 1.12.1, Anthropic SDK 0.40.1. These are lockfile versions, not verified installed packages.
- `src/app.js` assembles middleware/routes; `src/server.js` starts HTTP. `src/config/env.js` reads configuration; `src/db/pool.js` exposes a pg pool, queries, and a transaction helper.
- PostgreSQL 16 is the configured Compose image. Root `docker-compose.yml` defines only `db`, port 5432, and persistent volume `pgdata`; it does not run the backend/frontend.
- Frontend source is present in `src/frontend/` (React/Vite). No full-stack check was performed.
- No repository `AGENTS.md`, test files, test/build/lint scripts for the backend, or Spec Kit constitution/specs/plans/tasks were found. Spec Kit setup belongs to BE-02.

## Configuration names

`src/backend/.env.example` lists `PORT`, `DATABASE_URL`, `JWT_SECRET`, `CLIENT_ORIGIN`, `ANTHROPIC_API_KEY`, and `AI_MODEL`. No local backend `.env` exists. Do not copy credentials into evidence.

`env.js` defaults the HTTP port to 4000, client origin to localhost:5173, access TTL to 15 minutes, and refresh TTL to seven days. It allows a development JWT secret fallback and does not validate required database/secret configuration. The AI model is configured by `AI_MODEL` with a source default; provider availability was not verified. The Anthropic client is created only when an API key exists.

## Actual command map

The README's `cd backend` is incorrect from the repository root; use `cd src/backend`. Commands below describe existing scripts, not commands all executed during BE-00.

| CWD | Command | Behavior / prerequisite |
|---|---|---|
| Repository root | `docker compose config --quiet` | Validate Compose configuration without starting services |
| Repository root | `docker compose ps` | Inspect this project's service state |
| Repository root | `docker compose up -d db` | Start configured PostgreSQL; NOT RUN in BE-00 |
| `src/backend` | `npm ci` | Install locked dependencies; NOT RUN, outside BE-00 scope |
| `src/backend` | `npm run` | List package scripts |
| `src/backend` | `npm start` | `node src/server.js`; requires runtime/dependencies |
| `src/backend` | `npm run dev` | `node --watch src/server.js`; requires a Node version supporting watch |
| `src/backend` | `npm run db:migrate` | Execute all of `src/db/schema.sql` against configured DB |
| `src/backend` | `npm run db:seed` | Insert demo organization/team/accounts/stages/courses; mutates DB |
| `src/backend` | `npm ls --depth=0` | Inspect installed dependencies |

There is no `npm test`, build, or lint script. After a future runtime setup, a baseline smoke should cover `GET /api/health`, protected routes without a token, invalid login input, and authenticated DB-backed requests using synthetic data. Health alone does not check DB readiness.

## Source route inventory

All paths below are under `/api`. CRUD means `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`. These handlers exist in source but are untested at runtime.

| Resource | Existing handlers |
|---|---|
| Health | `GET /health`, returns `{ok: true}` without querying DB |
| Auth | `POST /auth/register`, `/login`, `/refresh`, `/logout`; `GET /auth/me` requires authentication |
| Staff | `GET /users`, `POST /users`, `PATCH /users/:id`; admin required for writes |
| Teams | CRUD `/teams`; admin writes/deletes, authenticated reads |
| Courses | CRUD `/courses`; admin/manager writes, admin deletes |
| Guardians | CRUD `/guardians` |
| Students | CRUD `/students`; `GET`/`POST /students/:id/guardians` |
| Leads | CRUD `/leads`; `POST /leads/:id/convert`; `PATCH /leads/:id/assign` for admin/manager |
| Pipeline | CRUD `/pipeline-stages`; admin writes/deletes |
| Enrollments | CRUD `/enrollments`; `GET /enrollments/board/all`; `PATCH /enrollments/:id/stage` |
| Activities / tasks | CRUD `/activities` and `/tasks` |
| Dashboard | `GET /dashboard/summary` |
| Audit | `GET /audit-logs`; admin only |
| AI drafts | `POST /ai/email-drafts/generate`; `GET /ai/email-drafts`; `PATCH /ai/email-drafts/:id`; `POST /ai/email-drafts/:id/approve` and `/discard` |

Other than health and public auth actions, routes mount behind JWT authentication. Generic CRUD defaults to all three roles for create/update and admin/manager for delete unless overridden. Auth uses bcrypt password hashes, signed access JWTs, hashed DB refresh tokens, and a rotating httpOnly, sameSite=lax cookie scoped to `/api/auth`. Logout revokes the supplied refresh token; it does not revoke already issued access JWTs.

## Database lifecycle and existing gaps

`schema.sql` defines 15 tables: organizations, teams, users, refresh_tokens, courses, guardians, students, student_guardians, leads, pipeline_stages, enrollments, activities, tasks, email_drafts, audit_logs. It uses UUID keys, foreign keys, checks, and indexes. Business timestamps generally use `timestamptz`, while course dates use `date`; no explicit business timezone strategy exists.

Migration is a single schema execution with `CREATE TABLE/INDEX IF NOT EXISTS`, not versioned migrations. No migration ledger, upgrade/rollback strategy, explicit whole-script transaction, or target DB guard exists. Seed uses a transaction but creates a new organization every time and globally unique demo emails prevent safe repeat runs. Neither script was run against a shared or real DB.

The source goes beyond a skeleton, but lacks acceptance evidence. Follow-up findings, not fixes in BE-00:

- BE-01/03: public organization registration and tenant model exist, although the contract excludes adding public signup/multi-tenancy. Preserve the current code until scope is reconciled. Lead status values and configurable enrollment stages differ from the contract's lead pipeline. The README's SMTP TODO conflicts with the draft-only scope; no email sending is implemented.
- BE-04/05/06: no readiness check, config validation, graceful pool shutdown, versioned migrations, or test harness. Generic CRUD lacks Zod field validation; health is independent of DB.
- BE-09/10/11: access authentication trusts JWT role/team claims without checking current active status; generic CRUD allows owner/assignee fields; write queries check visibility before updating instead of applying owner scope in the mutation itself. Guardians and activities use organization filtering without owner/team scoping. Related-record tenant/scope validation needs review.
- BE-21/24/25/28: no contact duplicate policy, stage history/transition matrix, conversion locking/idempotency, intake entity, or enrollment seat-capacity protection. Conversion is transactional but reads eligibility before its transaction. Enrollment-to-conversion integration is explicitly TODO.
- BE-14/42/44: audit inserts run asynchronously after the response instead of participating in the mutation transaction. AI has a local fallback stored with `ai_model: mock`, draft persistence/approval/discard, and no explicit application timeout/quota/output schema validation. No live provider call was made.
- Import, appointment scheduling/results, system settings, lost-reason reports, and aggregated lead timeline have no dedicated implementation found. Tasks support generic status edits but lack a dedicated overdue workflow.

## Baseline evidence

| Check | Result |
|---|---|
| `git status --short --branch` (root) | PASS: initial branch `Backend`; only contract/worklog untracked; no tracked source diff |
| `node --version` (root) | FAIL: command not found, exit 127 |
| `npm run` (backend) | FAIL: command not found, exit 127; chained `npm ls --depth=0` NOT RUN |
| `npm start` (backend) | FAIL: command not found, exit 127; application did not start |
| Runtime/client lookup | Node, nodejs, npm, psql, pg_isready unavailable on PATH; no Node found at the checked nvm/local/opt locations; backend node_modules absent |
| `docker compose version` (root) | PASS: v5.5.1 |
| `docker compose config --quiet` (root) | PASS |
| `docker compose ps` (root) | PASS: empty service list; no running DB for this Compose project, DB connectivity not tested |
| Python JSON comparison of package/lock root dependencies (root) | PASS: declarations match; 19 backend JS files and 15 schema tables inventoried |
| Start/dev, JavaScript syntax check, health/auth/DB/API/AI tests | NOT RUN successfully: missing runtime/dependencies/configured running DB; no live AI evidence |
| Migration/seed | NOT RUN: no isolated configured DB; no DB changes authorized by this survey |

BE-00 inventory is ready for review despite the recorded environment limits. BE-01 is next after user acceptance; business rules remain undecided. Runtime acceptance is pending setup in a later task or an environment with the prerequisites available.
