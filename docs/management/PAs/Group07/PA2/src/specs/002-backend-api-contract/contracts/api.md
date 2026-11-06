# API contract — BE-03

**Target contract v0.1.0, 2026-10-04.** This defines intended behavior for later BE tasks.
Current source inventory: [baseline](../../../../docs/backend/BASELINE.md).
Business rules/permissions: [requirements](../../../../docs/backend/REQUIREMENTS.md).
Source-present means a handler exists; it does not mean runtime acceptance passed.

## Common conventions

- Keep `/api` as the URL prefix; no `/v1` rename in this roadmap. Contract version is document metadata.
  Breaking changes require a documented frontend handoff before replacement.
- JSON requests/responses; exceptions: multipart import and empty 204 responses. UUID IDs;
  malformed UUID/input → 400. Auth fields retain camelCase (`fullName`, `teamId`, `accessToken`);
  business resources retain snake_case. `org_id` is internal and not client-writable.
- Instants are RFC3339 with an explicit offset; responses UTC `Z`. Date-only values `YYYY-MM-DD`.
  Business dates use Asia/Ho_Chi_Minh; inclusive `from/to` becomes [local start, day after end).
- Create → 201 resource, read/update/action → 200, logout → 204. Detail/action resources return
  bare objects. Lists return `{data,total,page,limit}`; totals/counts use the same authorization scope.
- Body allowlists per action; unknown/protected fields and empty PATCH → 400. Validate types,
  bounds, enum, dates and linked resources before SQL. Business stage writes use their action only.
- Planned BE-04: 1 MiB JSON body limit; server-generated UUID request ID in `X-Request-ID` and
  error `requestId`. Upload limit separately 5 MiB (BE-36). Oversized body/upload → 413.

## Lists and allowlists

`page`: integer ≥1, default 1. `limit`: integer 1–100, default 20. Reject invalid values (400).
`q`: trimmed text, maximum 100 characters, only listed searchable fields.
`sort`: one allowlisted field; `order`: asc/desc, default desc; tie-break by `id` in the same direction.
Default `created_at DESC,id DESC` unless below. Filters combine with AND; no arbitrary SQL/column names.
Unknown/repeated query keys → 400. `from/to` must form a valid ordered date range.

| Resource | Filters | Sort fields / default override | q fields |
|---|---|---|---|
| users | role, team_id, is_active | full_name, created_at / full_name asc | full_name, email |
| teams | is_active | name, created_at | name |
| courses | level, status, needs | name, tuition, created_at | code, name |
| intakes | course_id, status, start_from, start_to | start_date, created_at / start_date asc | none |
| leads | stage, owner_id, team_id, source, from, to | full_name, created_at, updated_at | full_name, phone, email |
| students | status, owner_id, team_id | full_name, created_at | full_name, phone, email |
| guardians | student_id (authorized parent required) | full_name, created_at | full_name, phone, email |
| enrollments | student_id, intake_id, course_id, status, from, to | created_at | none |
| appointments | lead_id, counselor_id, type, status, from, to | start_at, created_at / start_at asc | none |
| activities | lead_id, type, from, to | occurred_at, created_at / occurred_at desc | subject |
| tasks | lead_id, assignee_id, status, priority, overdue, from, to (deadline) | due_at, created_at / due_at asc, nulls last | title |
| audit-logs | entity_type, user_id, action, from, to | created_at | none |

All rows describe target capabilities, including fields absent from current schema. Only implemented
filters are available today; feature tasks add validation, metadata and scope. Team/owner filters narrow
scope and cannot grant access. Named `needs` is an exact normalized need tag, not arbitrary text SQL.
Timeline/stage-history use `page/limit`, immutable event timestamp + id ordering, no custom sort.
Reports use `from/to`, `course_id`, `counselor_id`, `team_id` only where applicable; validate scope.
Existing persisted AI draft list remains legacy until BE-42–44 defines its continued use.

## Authentication and errors

Retain Bearer access JWT (15m) and opaque refresh cookie (7 days). Login/refresh return
`{user:{id,orgId,teamId,email,fullName,role},accessToken}`; never return refresh token/hash.
Target: server validates current active identity and session, refresh rotates atomically;
logout revokes its session including access JWTs; change password verifies old password and
revokes all sessions (client re-login). Session tracking/lifecycle is implemented in BE-07–10.

Cookie target: httpOnly, sameSite=lax, path=/api/auth; secure on HTTPS deployment, explicitly
insecure only local HTTP dev. Credentialed CORS uses exact configured CLIENT_ORIGIN.
Browser login/refresh/logout require matching `Origin` and `X-CSRF-Protection: 1`; reject missing/
untrusted origin or marker with 403. Nonbrowser tests send both. Bearer-only change-password
requires Bearer auth and does not accept cookie-only identity. Cookie clearing uses the same
attributes. Frontend must add the marker to login/refresh/logout; CORS permits it. BE-08–10 owns this.

Target errors retain existing `message/details` compatibility and add stable `code/requestId`:
```json
{"code":"VALIDATION_ERROR","message":"Invalid input","details":{"fieldErrors":{"email":["Invalid email"]}},"requestId":"00000000-0000-4000-8000-000000000099"}
```
`details` is optional and contains field errors only; never echo credentials, contacts, SQL or provider payloads.

| Status | Stable code | Meaning / client action |
|---|---|---|
| 400 | VALIDATION_ERROR | Invalid shape/type/filter/UUID; show field errors |
| 401 | UNAUTHENTICATED | Missing/invalid/expired/revoked session, inactive identity or invalid login; refresh private request once, then login |
| 403 | FORBIDDEN | Authenticated role/action denied, or rejected cookie origin/marker; no refresh retry |
| 404 | NOT_FOUND | Missing or outside-scope resource, or unknown route; no existence disclosure |
| 409 | CONFLICT | Duplicate/stale state/last active Manager/capacity invariant; refetch or correct input, no automatic mutation retry |
| 413 | PAYLOAD_TOO_LARGE | Body/upload limit exceeded |
| 429 | RATE_LIMITED | Login/AI quota; bounded Retry-After in seconds |
| 500 | INTERNAL_ERROR | Generic message plus request ID; filtered server log |
| 503 | UNAVAILABLE | Readiness DB failure, AI disabled/missing key/provider unavailable; no mock success in production |
| 504 | PROVIDER_TIMEOUT | AI deadline exceeded; report retry option without claiming success |

BE-04 introduces common errors/request IDs; later tasks add domain-specific mappings. Existing code
currently returns message/details without code/requestId, generic CRUD clamps page/limit and ignores
unknown fields; this target is not enforced yet. Invalid JSON → 400; valid but missing related resource
→ 404; stale/invalid allowed-stage action or lost reason missing → 409/400 respectively.

Success example: `GET /api/leads?page=1&limit=20&sort=created_at&order=desc` (target):
```json
{"data":[{"id":"00000000-0000-4000-8000-000000000001","full_name":"Synthetic Learner","stage":"new","owner_id":"00000000-0000-4000-8000-000000000002"}],"total":1,"page":1,"limit":20}
```
Illustrative error examples (HTTP status + body):
```json
[{"status":401,"body":{"code":"UNAUTHENTICATED","message":"Authentication required","requestId":"00000000-0000-4000-8000-000000000099"}},{"status":403,"body":{"code":"FORBIDDEN","message":"Action forbidden","requestId":"00000000-0000-4000-8000-000000000099"}},{"status":404,"body":{"code":"NOT_FOUND","message":"Resource not found","requestId":"00000000-0000-4000-8000-000000000099"}},{"status":409,"body":{"code":"CONFLICT","message":"Intake capacity reached","requestId":"00000000-0000-4000-8000-000000000099"}}]
```
Examples are synthetic contract illustrations, not captured test responses.

## Resource / operation roadmap

Paths below omit `/api`. Standard target CRUD = list/detail/create/PATCH allowed fields; no generic
hard-delete. Field lists are schema outlines, not complete create payloads; required/default/enum/bounds
are finalized in each feature spec before implementation. Protected identity/history fields are read-only.

| Resource / target schema outline | Source-present behavior | Planned operations / owner task | Frontend dependency |
|---|---|---|---|
| Health: ok, readiness | GET /health, no DB query | GET /health/live and /health/ready; retain /health liveness alias, BE-04 | distinguish DB readiness |
| Auth/staff/team: identity/profile/active/membership | register/login/refresh/logout/me; users list/create/PATCH; teams CRUD | remove register; POST /auth/change-password; session validation; profiles/team active state, BE-07–13 | origin marker, re-login, role choices |
| Audit/config: actor/action/entity/time/request_id | GET /audit-logs | pagination/detail GET /audit-logs/:id, BE-14/15; env-only settings BE-16, no public settings endpoint | error/request ID and audit paging |
| Course: code/name/level/duration/tuition/needs/status; intake: course_id/start_date/schedule/capacity/status/available_seats | courses CRUD; capacity/date on course | course/intake CRUD /intakes; GET /courses/suggestions (level,needs,schedule); BE-18–20 | separate intake from course; filter/seat display |
| Lead: contact/source/proficiency/needs/interests/team/owner/stage | leads CRUD, PATCH /:id/assign; POST /:id/convert | scoped CRUD/assignment; POST /leads/:id/stage (stage,expected_stage,reason), GET /leads/:id/stage-history; BE-21–24 | stage field replaces old status vocabulary |
| Student/guardian: contact/lead link/guardian links | students/guardians CRUD; GET/POST /students/:id/guardians | scoped CRUD/link/unlink DELETE /students/:id/guardians/:guardianId (relationship only); BE-25–27 | scoped guardian views, conversion linked to enrollment |
| Enrollment: student_id/intake_id/course_id/status/history | enrollments CRUD, /board/all and PATCH /:id/stage; separate lead convert | POST /leads/:id/enroll (intake_id,expected_stage) atomically; POST /enrollments for existing student; POST /enrollments/:id/cancel (reason); GET /students/:id/enrollments; BE-28/29 | select intake; stop standalone convert/old enrollment-stage pipeline |
| Appointment: lead/counselor/type/start/end/status/result | none | /appointments list/detail/create/PATCH/reschedule; POST /:id/complete or /cancel; BE-30/31 | daily calendar/result workflow |
| Interaction/task/timeline: parent/actor/content; assignee/deadline/priority/status | activities/tasks CRUD | scoped actions; POST /tasks/:id/complete or /reopen; GET /leads/:id/timeline; BE-32–35 | overdue calculation, activity ordering |
| Import: owner/batch/checksum/expiry/counts/errors | none | POST /leads/import/preview multipart file; POST /leads/import/:batchId/commit; BE-36–38 | row errors, stale batch, replay result |
| Reports: scoped metrics/period | GET /dashboard/summary uses current legacy conversion | GET /dashboard/summary (approved semantics), /dashboard/courses, /dashboard/counselors, /dashboard/lost-reasons, /dashboard/personal; BE-39–41 | cohort/date/owner-at-event definitions |
| AI: lead_id/purpose/language/tone/context → subject/body/mode | generate/list/PATCH/approve/discard persisted drafts | same POST /ai/email-drafts/generate; add approved purposes/language/tone, leadId camelCase retained; response includes mode + subject/body; BE-42–44 | explicit mock/live/unavailable; copy/edit/regenerate, no send |

Legacy public signup, generic DELETE, standalone lead convert and configurable enrollment stages are
source-present but outside the target behavior; remove/disable only in their responsible task with
frontend handoff and migration review. No automatic removal in BE-03. Current AI approve does not send
mail; preserve persisted flow until its use-case review. Do not advertise its approval as sending.
Register literal paths such as import/suggestions before parameter routes; UUID validation prevents
reserved path names from becoming SQL IDs. No orphan empty endpoints are added for this inventory.

## Backend organization

Keep `app.js` middleware/mounts, `server.js` lifecycle, config/env and current modules. Routes parse
allowlisted input and call module services; services own permission + business rules and transaction
boundaries. Use existing `db/pool.js` query/tx; transaction collaborators accept the same pg client,
including audit. Scoped SQL predicates apply at the actual read/mutation, not only a prior GET.

Add service/repository files within the existing module only as its task needs them. `utils/crud.js`
remains an internal allowlisted helper for simple resources, never a client-selected table/column API.
Complex transitions/enrollment/import bypass generic mutation logic through explicit services.
Response serializers whitelist public fields; generic SELECT * is not the public schema contract.
Error middleware owns status/code/request ID and redaction; authentication loads trusted current state.

## Approved NFR — measured later in BE-49

User approved on 2026-10-04: **10,000 synthetic leads, 10 concurrent requests; p95 list/timeline
≤500ms, dashboard ≤1s; import batch of 1,000 rows ≤10s. AI measured separately, timeout 20s.**

Benchmark procedure: record commit, CPU/RAM, Node/PostgreSQL versions, indexes, dataset distribution,
request mix and payload sizes. Warm up 30s; measure reads for 5 minutes at concurrency 10; use separate
single-batch import timing runs (preview+commit total ≤10s, excluding upload network transfer).
Report p95, errors, query count and repeatability; performance must not bypass scope/invariants.
These are synthetic-test targets, not a production SLA or measured PASS. No benchmark ran in BE-03.
