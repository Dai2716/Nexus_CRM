# Lead Interactions API Contract

**Status**: Existing routes to verify against this contract during implementation.  
**Authentication**: Existing session/JWT middleware.  
**Authorized roles**: Admissions Counselor and Admissions Manager, constrained by Lead scope. Admin is denied.

## Read Lead interactions

`GET /api/leads/{leadId}/interactions`

- `leadId`: UUID of a Lead visible to the authenticated user.
- Success: `200 OK`, JSON `{ "data": [Interaction, ...] }`, ordered newest first.
- Interaction representation includes `id`, `type`, `subject`, `summary`, `author_id`, `author_name`, and `occurred_at`.
- Errors: established validation/authentication errors; inaccessible or nonexistent Lead does not disclose its interaction data.
- The route performs no mutation.

## Create a Lead interaction

`POST /api/leads/{leadId}/interactions`

Request:

```json
{
  "type": "call | meeting | note",
  "summary": "Trimmed, non-empty text up to 2000 characters"
}
```

- The request must reject unknown fields, including a client-supplied `author_id`.
- Success: `201 Created`, JSON containing the created interaction representation.
- The authenticated user is the author; event time is server generated.
- The activity and `interaction.create` audit record are one atomic operation.
- The Lead must be in the user's write scope and not archived.
- Errors: `400` for invalid input; `403` when the role is not permitted; established non-disclosure behavior for out-of-scope/nonexistent Leads; `409` for archived Lead; authentication errors when the session is invalid. Exact response envelope follows existing error middleware.

## Append-only safeguards

- Generic `POST /api/activities` must reject creation with a Lead association; use the specialized route.
- Generic `PATCH /api/activities/{id}` and `DELETE /api/activities/{id}` must reject mutations.
- These safeguards apply to Lead interactions even when the generic activity route is called directly.
