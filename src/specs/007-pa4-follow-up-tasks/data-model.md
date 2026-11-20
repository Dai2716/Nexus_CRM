# Data Model: Tasks & Follow-up Items

## Table: `tasks`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | uuid | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique task identifier |
| `org_id` | uuid | NOT NULL, REFERENCES organizations(id) | Tenant scoping boundary |
| `title` | text | NOT NULL | Task title / summary |
| `description` | text | NULL | Additional instructions / background |
| `due_at` | timestamptz | NOT NULL | Scheduled deadline (must be future on create) |
| `status` | text | NOT NULL, DEFAULT 'todo' | Enum: `todo`, `doing`, `done`, `cancelled`, `closed` |
| `priority` | text | NOT NULL, DEFAULT 'medium' | Enum: `low`, `medium`, `high` |
| `assignee_id` | uuid | REFERENCES users(id) | Counselor assigned to execute task |
| `lead_id` | uuid | REFERENCES leads(id) ON DELETE CASCADE | Associated prospective student |
| `outcome` | text | NULL | Notes / resolution upon completion |
| `completed_at` | timestamptz | NULL | Recorded when status transitioned to `done` |
| `created_by` | uuid | REFERENCES users(id) | User who created the task |
| `created_at` | timestamptz | NOT NULL DEFAULT now() | Creation timestamp |
| `updated_at` | timestamptz | NOT NULL DEFAULT now() | Mutation timestamp |

## State Machine

```mermaid
stateDiagram-v2
    [*] --> todo : Create (due_at > now)
    todo --> doing : Start Working
    todo --> done : Complete (record outcome & completed_at)
    doing --> done : Complete (record outcome & completed_at)
    todo --> cancelled : Cancel Task
    doing --> cancelled : Cancel Task
    todo --> todo : Reschedule (new due_at > now)
    done --> [*]
    cancelled --> [*]
```
