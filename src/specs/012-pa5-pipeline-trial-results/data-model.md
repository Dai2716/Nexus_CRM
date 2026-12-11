# F04 Data Model

## Existing entities

- `leads.status` stores the canonical stage; `version`, `archived_at`, and `lost_reason` support transition controls.
- `lead_stage_history` stores immutable stage changes, actor, timestamp, reason, and request ID.
- `appointments` belongs to a Lead and carries `appointment_type`, `scheduled_at`, and lifecycle `status`.
- `audit_logs` records domain changes through the existing audit service.

## Proposed assessment result entity

The discovery found no result table. The PA5 baseline proposes a new table (working name `trial_results`) with one current row per appointment:

| Field | Meaning |
|---|---|
| `id` | Result identifier |
| `org_id` | Organization boundary |
| `lead_id` | Lead evaluated |
| `appointment_id` | Eligible placement/trial appointment; unique current result |
| `score_value` | Numeric assessment score/outcome |
| `score_scale` | Human-readable scale label, when applicable |
| `score_max` | Optional numeric maximum for range validation |
| `recommended_level` | Assessed proficiency / recommended learning level |
| `instructor_comments` | Optional evaluator notes |
| `admissions_recommendation` | Optional internal recommendation |
| `version` | Optimistic concurrency version |
| `created_by`, `created_at` | Creation attribution |
| `updated_by`, `updated_at` | Latest edit attribution |

Exact SQL types, requiredness of scale metadata for each score type, and audit snapshot shape remain implementation/review decisions. Enforce appointment/Lead/org consistency and uniqueness in the database as well as service logic. Do not add a Lead-stage side effect for result writes.

## Transaction boundaries

First result save, appointment completion, Lead timeline activity, and audit record commit or roll back together. Result edits update the result with a version guard and write before/after audit data atomically. Stage transition and its history/audit writes remain atomic under the existing service.

## F05 integration boundary

F05 needs the latest completed placement result's recommended level for a Lead. Provide a scoped query/resolver owned by F04; its behavior for no completed assessment is `null`/missing. Do not duplicate assessed-level storage in F05.
