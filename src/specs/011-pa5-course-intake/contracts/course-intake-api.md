# API Contract: Course and Intake Management

Performed by: Phan Le Thanh Nhan | Reviewed by: Pending (M3) | Edited by: Claude Code under user direction

All paths are under `/api` and require a valid session. Unauthenticated requests return 401. Unknown body or query fields return 400.

| Method and path | Roles | Success |
|---|---|---|
| `GET /courses` | Admin, Manager, Counselor | 200 paginated list |
| `GET /courses/:id` | Admin, Manager, Counselor | 200 course |
| `POST /courses` | Manager | 201 course |
| `PATCH /courses/:id` | Manager | 200 course |
| `DELETE /courses/:id` | None | 405 |
| `GET /courses/search` | Manager, Counselor | 200 search results |
| `GET /class-intakes` | Manager, Counselor | 200 list |
| `POST /class-intakes` | Manager | 201 intake |
| `PATCH /class-intakes/:id` | Manager | 200 intake |
| `DELETE /class-intakes/:id` | None | 405 |
| `GET /leads/:id/course-suggestions` | Manager, Counselor | 200 suggestions |
| `POST /leads`, `PATCH /leads/:id` | Existing | Existing response plus availability |

## Courses

List query: `q`, `status`, `page` (default 1), `limit` (default 20, maximum 100). Response: `{ data, total, page, limit }`. Only Managers see draft and hidden courses in full catalog lists; other roles receive open courses.

Create body: `code`, `name`, `program`, `curriculum`, `level`, `duration_weeks`, `tuition`; optional `status` (`open` default, or `closed`).

Update body: `expected_version` and at least one create field; optional `confirm_hide: true`.

Search query: `q`, `level`, `slot`, `start_from`, `start_to`. Dates are inclusive and `start_from` cannot exceed `start_to`. Response:

    { "data": [{ "id": "uuid", "code": "ENG-B2", "name": "English B2", "level": "B2",
      "duration_weeks": 12, "tuition": 3000000,
      "intakes": [{ "id": "uuid", "intake_code": "B2-01", "start_date": "2027-01-11",
        "end_date": "2027-04-05", "schedule": "Mon-Wed 18:00-20:00",
        "schedule_slots": ["weekday_evening"], "capacity": 20, "occupancy": 18,
        "remaining_seats": 2, "availability": "Limited" }] }] }

## Intakes

List query: optional `courseId`; Manager-only `status` with `upcoming`, `active`, `closed`, `cancelled` or `all`. A Counselor sending `status` receives 403. Without it, both roles receive upcoming and active.

Create body adds `schedule_slots` to the existing fields. Update accepts it optionally.

## Suggestions

Response:

    { "lead_id": "uuid",
      "profile": { "learning_needs": "Work English", "course_ids": ["uuid"],
        "assessed_level": "B2", "availability_slots": ["weekday_evening"] },
      "data": [{ "course_id": "uuid", "course_name": "English B2", "course_level": "B2",
        "tuition": 3000000, "intake_id": "uuid", "intake_code": "B2-01",
        "start_date": "2027-01-11", "schedule": "Mon-Wed 18:00-20:00",
        "remaining_seats": 2, "availability": "Limited", "score": 3,
        "matches": { "goal": true, "level": true, "schedule": true },
        "requires_interest": false }] }

`requires_interest` is true exactly when `matches.goal` is false.

## Errors

| Status | Code | Condition |
|---|---|---|
| 400 | Existing validation response | Invalid fields or identifiers |
| 403 | Existing authorization response | Role not permitted |
| 404 | Existing not-found response | Record absent or Lead outside scope/archived |
| 405 | `METHOD_NOT_ALLOWED` | Delete |
| 409 | `DUPLICATE_COURSE_CODE` | Course code used |
| 409 | `STALE_COURSE_VERSION` | Course changed |
| 409 | `HIDE_CONFIRMATION_REQUIRED` | Current intakes exist; details include their count |
| 409 | `DUPLICATE_INTAKE_CODE` | Intake code used |
| 409 | `STALE_INTAKE_VERSION` | Intake changed |
| 409 | `CAPACITY_BELOW_OCCUPANCY` | Capacity too low |
| 409 | `ACTIVE_REGISTRATIONS_EXIST` | Cancelling an occupied intake |
| 422 | `INSUFFICIENT_LEARNING_PROFILE` | Details list `course_interest`, `assessed_level` and/or `availability_slots` |

Error bodies keep the existing `{ code, message, details?, requestId }` shape. Only `HIDE_CONFIRMATION_REQUIRED`, `CAPACITY_BELOW_OCCUPANCY` and `INSUFFICIENT_LEARNING_PROFILE` gain details: `affected_intakes`; `occupancy` and `capacity`; and `missing`, respectively.
