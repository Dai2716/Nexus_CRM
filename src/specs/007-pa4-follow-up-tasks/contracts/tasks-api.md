# API Contract: Tasks & Follow-up Items

## 1. List Tasks (`GET /api/tasks`)
Query parameters:
- `leadId`: UUID (optional, filter by specific lead)
- `status`: `todo` | `doing` | `done` | `cancelled` (optional)
- `overdue`: `true` | `false` (optional)
- `assigneeId`: UUID (optional)
- `q`: text (optional, max 100 characters). Case-insensitive match on task title or lead name; `%` and `_` are matched literally.

Access: Counselor and Manager only (`403` for other roles). Results are scoped to the caller: a Counselor sees tasks assigned to them; a Manager sees tasks assigned to members of their team.

Response `200 OK`:
```json
{
  "data": [
    {
      "id": "c1f7a18b-...",
      "title": "Call student to confirm attendance",
      "description": "Follow up regarding course syllabus",
      "due_at": "2026-11-25T10:00:00Z",
      "status": "todo",
      "priority": "high",
      "assignee_id": "8489c6d4-...",
      "lead_id": "902d1844-...",
      "lead_name": "Nguyen Van A",
      "is_overdue": false,
      "outcome": null,
      "completed_at": null,
      "created_at": "2026-11-20T08:00:00Z"
    }
  ]
}
```

## 2. Create Follow-up Task (`POST /api/tasks`)
Rules: `title` is required (1–255 characters after trimming); `priority` is `low` | `medium` | `high` (default `medium`); `dueAt` must be in the future. The assignee is always the current Lead owner, who must be an active Counselor. A Counselor may only create tasks for Leads they own.

Errors: `400` validation (past deadline, empty title, unassigned lead); `403` Counselor on another Counselor's lead; `404` lead not found or outside scope; `409` archived lead (`ARCHIVED_LEAD`) or owner not an active Counselor (`INACTIVE_LEAD_OWNER`).

Request Body:
```json
{
  "leadId": "902d1844-...",
  "title": "Send course quote and schedule trial",
  "description": "Discuss evening schedule",
  "priority": "high",
  "dueAt": "2026-11-24T14:30:00Z"
}
```
Response `201 Created`:
```json
{
  "id": "c1f7a18b-...",
  "title": "Send course quote and schedule trial",
  "status": "todo",
  "priority": "high",
  "due_at": "2026-11-24T14:30:00Z",
  "assignee_id": "8489c6d4-...",
  "lead_id": "902d1844-...",
  "is_overdue": false,
  "created_at": "2026-11-20T08:00:00Z"
}
```

## 3. Reschedule Task (`PATCH /api/tasks/:id/reschedule`)
Request Body:
```json
{
  "dueAt": "2026-11-26T09:00:00Z",
  "reason": "Student requested callback tomorrow"
}
```
Response `200 OK`:
```json
{
  "id": "c1f7a18b-...",
  "due_at": "2026-11-26T09:00:00Z",
  "is_overdue": false,
  "updated_at": "2026-11-20T08:15:00Z"
}
```

## 4. Mark Task Complete (`PATCH /api/tasks/:id/complete`)
Request Body:
```json
{
  "outcome": "Parent confirmed enrollment for December cohort."
}
```
Response `200 OK`:
```json
{
  "id": "c1f7a18b-...",
  "status": "done",
  "outcome": "Parent confirmed enrollment for December cohort.",
  "completed_at": "2026-11-20T08:20:00Z",
  "is_overdue": false
}
```

Errors for sections 3 and 4: `404` task not found or outside scope; `409` task already `done`, `cancelled` or `closed` (reschedule and complete).

## 5. Cancel Task (`DELETE /api/tasks/:id`)
Soft-cancels the task (`status = 'cancelled'`); the row is kept. Scoped like the other task operations, writes a timeline note on the lead and a `task.cancel` audit entry in the same transaction.

Response `200 OK`: the updated task with `status: "cancelled"` and `is_overdue: false`.

Errors: `404` task not found or outside scope; `409` task already `done`, `cancelled` or `closed`.

