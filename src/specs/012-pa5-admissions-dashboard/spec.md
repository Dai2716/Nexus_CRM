# Feature Specification: Admissions Dashboard & Role-Scoped Reporting

Document record: F08 feature specification; role-access clarification reviewed 2026-12-20.

**Feature**: `012-pa5-admissions-dashboard` | **Status**: Drafted 2026-12-05; role-access clarification reviewed 2026-12-20
**Traceability**: F08/UC-001; FR-038; DEC-01, DEC-05, DEC-06

## User stories and acceptance

### US1: Role-scoped admissions summary & lead pipeline metrics (F08/UC-001, FR-038)

- AC-101: Authenticated **Managers**, **Counselors**, and **Admins** can access `/api/dashboard/summary` and the Dashboard page. Unauthenticated requests return `401`.
- AC-102: **Lead stage distribution** reflects the current snapshot of non-archived leads within the caller's authorized scope (`new`, `contacted`, `consulting`, `trial`, `enrolled`, `lost`) without requiring a date range.
- AC-103: **Period-based admissions results & conversion** use the selected date range (`from`..`to`, defaulting to the last 30 days) and compute converted leads from `leads.converted_student_id IS NOT NULL` and active class enrollments from `registrations` (`status = 'active'`) joined with `class_intakes` and `courses` (replacing legacy `enrollments` and `status = 'converted'`).
- AC-104: **Lost reasons breakdown** summarizes `lost` transitions within the selected date range from `lead_stage_history` (`to_stage = 'lost'`) within the caller's scope.

### US2: Counselor workload, outcomes, and follow-up task metrics (F08/UC-001, FR-038)

- AC-201: **Managers** see consolidated metrics for Counselors in their authorized team scope and can filter by a specific `counselorId` (or view all). Selecting a Counselor outside their team/org returns `403` or `404` without disclosing another team's data.
- AC-202: **Counselors** see only their own assigned leads, conversions, active enrollments, and task metrics (`pending`, `overdue`, `done`). They cannot pass `counselorId` for another user (`403`) and never see other Counselors' performance or student personal data.
- AC-203: **Admins** can view organization-wide aggregate dashboard metrics across teams, including Lead and Counselor counts, but only for Leads with a non-NULL `team_id`. Admin dashboard responses must not expose individual Lead records, customer contact details, or student personal data. Tasks linked to a Lead are counted only when that Lead has a non-NULL `team_id`; standalone tasks with no Lead remain eligible for task metrics.

### US3: Class capacity and registrations by course/intake (F08/UC-001, FR-038)

- AC-301: Both **Managers** and **Counselors** can view general class capacity across the organization (`class_intakes` joined with `courses`), including intake code, course name, schedule, start date, status, `occupancy`, `capacity`, and `remaining_seats`, filterable by `courseId` and `classStatus` (`all`, `upcoming`, `active`, `closed`, `cancelled`).
- AC-302: **Registrations by course/class** aggregates active `registrations` within the selected date range (`from`..`to`), optionally filtered by `courseId`.

### US4: Filter validation, table/chart toggle, and empty/error states

- AC-401: Supplying an invalid date format or `from > to` returns `400` with a clear validation message (`The start date must not be after the end date.`).
- AC-402: The Dashboard UI provides date-range filters (`from`, `to`), Manager-only Counselor filter, Course & Class Status filters, a **View Chart / View Table** toggle for supported report sections, and clear empty/error states with retry.
