# Requirements Checklist: FR-033 & F06/UC-002

- [x] Task title is required and cannot be whitespace only.
- [x] Supported priorities are `low`, `medium`, `high`.
- [x] Task creation requires a future deadline (`due_at > now`).
- [x] Lead ownership verification: tasks are assigned to the lead's current owner counselor.
- [x] Overdue status is derived dynamically when `status = 'todo' AND due_at < now()`.
- [x] Tasks in `doing`, `done`, `closed`, `cancelled` are never marked overdue.
- [x] Rescheduling requires a new future deadline.
- [x] Marking complete records `completed_at`, outcome note, and appends a timeline interaction event.
- [x] Role scoping restricts counselors to own tasks/leads (`O`) and managers to team tasks (`T`).
