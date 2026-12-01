# Data Model: Course and Intake Management

Performed by: Phan Le Thanh Nhan | Reviewed by: Pending (M3) | Edited by: Claude Code under user direction

Migration `0012_course_catalog_intakes.sql` is forward-only and additive. No existing row is deleted or assigned an invented value. The number must be confirmed with all owners before merge.

## New columns

| Table | Column | Type | Null | Constraint |
|---|---|---|---|---|
| `courses` | `program` | text | Yes | API requires it on create |
| `courses` | `curriculum` | text | Yes | API requires it on create |
| `courses` | `level` | text | Yes | A1, A2, B1, B2, C1 or C2 |
| `courses` | `duration_weeks` | integer | Yes | Positive |
| `courses` | `version` | integer | No, default 1 | Positive |
| `courses` | `updated_at` | timestamptz | No, default `now()` | |
| `class_intakes` | `schedule_slots` | text[] | Yes | Non-empty; allowed values only; no null elements |
| `leads` | `availability_slots` | text[] | Yes | Non-empty; allowed values only; no null elements |

Null means not configured. Clearing availability stores null, not an empty array. The API rejects duplicate slots and stores them in the order below.

Allowed slots: `weekday_morning`, `weekday_afternoon`, `weekday_evening`, `weekend_morning`, `weekend_afternoon`, `weekend_evening`.

## Existing fields

| Field | Use |
|---|---|
| `courses.status` | `open` is Active; `closed` is Hidden; `draft` remains visible to Managers and is not searchable |
| `courses.start_date`, `end_date`, `capacity` | Legacy; not shown or edited. Intakes own dates and capacity. |
| `courses.tuition` | Base tuition in VND, zero or greater |
| `class_intakes.schedule` | Human-readable schedule; not used in matching |
| `class_intakes.occupancy` | Changed only by F07 |
| `lead_courses` | Interests used by the Goal rule; falls back to `interested_course_id` when empty, as F07 does |

## Legacy rows

Existing courses and intakes remain valid and searchable. They cannot be suggested until a Manager completes the missing fields.

## External input from F04

`resolveAssessedLevel(client, { orgId, leadId })` returns one CEFR value or null. F04 owns its storage. F05 creates no assessment column or table.
