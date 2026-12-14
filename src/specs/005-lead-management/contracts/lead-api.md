# Lead API Contract (Target)

Status: planned contract for BE-21–24; these routes are not evidence of current implementation. Follow shared conventions in [BE-03](../../002-backend-api-contract/contracts/api.md). Prefix `/api`; JSON body/response; UUID resource IDs; business fields snake_case; auth fields retain existing camelCase. Authenticated active identity is mandatory.

## Access and common behavior

- Admin (where applicable) is organization scoped. Manager reads/writes are scoped to own `team_id`; Counselor reads/writes are scoped to own `owner_id`.
- A Lead always has an active, server-derived team on creation, even when its owner is null. Manager Lead scope is by Lead `team_id`; ownerless does not mean organization-wide. Historical Lead team backfill requires reliable evidence, and unresolved legacy rows gate full F03 scope. See the PA5 addendum in [spec.md](../spec.md) and [data model](../data-model.md).
- Owner/team query filters only narrow trusted scope. A cross-scope or absent resource returns the contract's non-disclosing 404 behavior. Forbidden actions return 403.
- Lists use `{data,total,page,limit}` and contract paging/sort validation. Filters combine with AND. Counts match row scope.
- `q` is trimmed (max 100 characters) and searches only learner `full_name`, `phone`, and `email`. Global shell search reuses this scoped behavior.
- Active leads are the default. Archive is a soft-delete action; no generic physical `DELETE /leads/:id`.
- Request fields are allowlisted. Generic PATCH cannot change owner, team, stage, actor, audit metadata, history or conversion linkage.

## Operations

| Method and path | Purpose | Target status |
|---|---|---|
| `GET /leads` | Scoped list with `q`, `stage`, `owner_id`, `team_id`, `source`, `from`, `to`, paging and sorting | 200 |
| `POST /leads` | Create lead with active team derived from authenticated actor; Counselor owner is current actor; Manager may omit owner or use an allowed same-team assignment | 201 |
| `GET /leads/:id` | Scoped active lead detail | 200 |
| `PATCH /leads/:id` | Update allowlisted non-stage, non-owner fields | 200 |
| `POST /leads/:id/archive` | Soft archive authorized lead; preserve business/history rows | 200 |
| `PATCH /leads/:id/assign` | BE-23 assignment/handover action, Manager or Admin with valid same-team target | 200 |
| `POST /leads/:id/stage` | Transition stage with `stage`, `expected_stage`, optional required `reason` | 200 |
| `GET /leads/:id/stage-history` | Scoped immutable history in event-time/id order with `page/limit` | 200 |

`POST /leads/:id/stage` must compare `expected_stage` with the current stage atomically; stale state returns 409. A same-stage retry returns current state without adding history. General field changes must not bypass this action.

## Duplicate confirmation

Create and contact-changing PATCH requests run duplicate matching against normalized learner phone/email. A match returns `409 CONFLICT` with a safe `DUPLICATE_CONFIRMATION_REQUIRED` code and generic warning; no record is written. The client may repeat the same action with the explicit allowlisted confirmation field (tentative name `confirm_duplicate: true`). The server revalidates the request, scope, and matches before committing. Canceling the warning makes no request and leaves data unchanged. The exact request body field and response shape are finalized with BE-03 validation/error conventions in BE-21/22; they cannot disclose cross-scope names or contact values. Guardian contact matches remain warnings, not learner duplicate matches.

## Error behavior

- `400 VALIDATION_ERROR`: invalid payload, field, enum, date, unknown key, or malformed identifier.
- `401 UNAUTHENTICATED`: absent, expired, revoked or inactive identity.
- `403 FORBIDDEN`: authenticated role lacks the action.
- `404 NOT_FOUND`: missing or out-of-scope parent/resource without existence disclosure.
- `409 CONFLICT`: duplicate confirmation required, stale expected stage, invalid transition, or terminal Enrolled state.

All request bodies and query parameters are validated with bounded allowlists and parameterized database operations. Responses are explicitly serialized; no `SELECT *` is a public schema contract.
