# Proposed API Contract: F04 Pipeline and Trial Results

This is a proposal aligned with existing routes and service boundaries. Final paths and payload names require review before implementation.

## Existing Lead routes

| Method | Path | Purpose |
|---|---|---|
| `PATCH` | `/api/leads/:id/stage` | Change stage with stage, expected version and optional reason |
| `GET` | `/api/leads/:id` | Read Lead, stage history, authorized actions and appointments |
| `POST` | `/api/leads/:id/appointments` | Schedule a Lead appointment |

## Proposed result routes

| Method | Proposed path | Purpose |
|---|---|---|
| `POST` | `/api/leads/:leadId/appointments/:appointmentId/result` | Create the first result and complete the appointment |
| `PATCH` | `/api/leads/:leadId/appointments/:appointmentId/result` | Edit the current result with expected version |

Proposed request fields: `score_value`, `score_scale` and/or `score_max`, `recommended_level`, optional `instructor_comments`, optional `admissions_recommendation`; updates include `expected_version`.

## Outcomes

- `200` or `201`: saved result and current appointment/result view.
- `400`: invalid or missing fields, invalid numeric/range score, or unsupported appointment type.
- `404`: missing Lead/appointment/result according to established scope-hiding policy; resolve against UC-002's 403 wording before implementation.
- `409`: duplicate create, ineligible lifecycle state, stale result version, or stale Lead stage version (existing stage API codes remain authoritative).
- `403`: authenticated role not permitted, where existing authorization policy uses explicit forbidden responses.

No delete endpoint is proposed. Stage transition remains on the existing route and never occurs implicitly from result writes.
